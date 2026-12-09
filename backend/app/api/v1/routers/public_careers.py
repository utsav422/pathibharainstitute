import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, Request, UploadFile, status
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.limiter import limiter
from app.models.career import CareerApplication, CareerOpening
from app.schemas.career import (
    CareerApplicationCreate,
    CareerOptionsOut,
    CareerOpeningDetailOut,
    CareerOpeningListOut,
)
from app.schemas.common import Paginated
from app.utils.pagination import paginate

router = APIRouter(tags=["Public Careers"])

UPLOAD_DIR = Path(settings.UPLOAD_DIR)
RESUME_DIR = UPLOAD_DIR / "careers"
RESUME_DIR.mkdir(parents=True, exist_ok=True)

RESUME_TYPES = {
    "application/pdf": ".pdf",
    "application/msword": ".doc",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
}
RESUME_EXTENSIONS = {".pdf", ".doc", ".docx"}


def _published_filter():
    return (CareerOpening.is_published.is_(True), CareerOpening.deleted_at.is_(None))


@router.get("/careers/options", response_model=CareerOptionsOut)
def career_options(db: Session = Depends(get_db)):
    departments = db.execute(
        select(CareerOpening.department)
        .where(*_published_filter(), CareerOpening.department.is_not(None))
        .distinct()
        .order_by(CareerOpening.department)
    ).scalars().all()
    employment_types = db.execute(
        select(CareerOpening.employment_type)
        .where(*_published_filter(), CareerOpening.employment_type.is_not(None))
        .distinct()
        .order_by(CareerOpening.employment_type)
    ).scalars().all()
    return CareerOptionsOut(
        departments=[d for d in departments if d],
        employment_types=[t for t in employment_types if t],
    )


@router.get("/careers", response_model=Paginated[CareerOpeningListOut])
def list_careers(
    db: Session = Depends(get_db),
    page: int = Query(1, ge=1),
    page_size: int = Query(9, ge=1, le=100),
    department: str | None = None,
    employment_type: str | None = None,
    featured: bool | None = None,
    search: str | None = None,
):
    stmt = select(CareerOpening).where(*_published_filter())
    if department:
        stmt = stmt.where(CareerOpening.department == department)
    if employment_type:
        stmt = stmt.where(CareerOpening.employment_type == employment_type)
    if featured is not None:
        stmt = stmt.where(CareerOpening.is_featured.is_(featured))
    if search:
        like = f"%{search.strip()}%"
        stmt = stmt.where(
            or_(
                CareerOpening.title.ilike(like),
                CareerOpening.short_description.ilike(like),
                CareerOpening.department.ilike(like),
            )
        )
    stmt = stmt.order_by(
        CareerOpening.is_featured.desc(),
        CareerOpening.display_order,
        CareerOpening.created_at.desc(),
    )
    return paginate(db, stmt, page, page_size, CareerOpeningListOut)


@router.get("/careers/{slug}", response_model=CareerOpeningDetailOut)
def get_career(slug: str, db: Session = Depends(get_db)):
    job = db.execute(
        select(CareerOpening).where(CareerOpening.slug == slug, *_published_filter())
    ).scalar_one_or_none()
    if not job:
        raise HTTPException(status_code=404, detail="Career opening not found")
    payload = CareerOpeningDetailOut.model_validate(job)
    payload.applications_count = db.execute(
        select(func.count()).select_from(CareerApplication).where(CareerApplication.career_id == job.id)
    ).scalar_one()
    return payload


def _save_resume(file: UploadFile, contents: bytes) -> str:
    ext = Path(file.filename or "").suffix.lower()
    content_type = (file.content_type or "").lower()
    if not ext or ext not in RESUME_EXTENSIONS:
        ext = RESUME_TYPES.get(content_type, "")
    if not ext or ext not in RESUME_EXTENSIONS:
        raise HTTPException(status_code=400, detail="Resume must be a PDF, DOC or DOCX file")
    if len(contents) > settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024:
        raise HTTPException(status_code=400, detail=f"Resume exceeds {settings.MAX_UPLOAD_SIZE_MB}MB limit")
    if not contents:
        raise HTTPException(status_code=400, detail="Resume file is empty")

    filename = f"{uuid.uuid4().hex}{ext}"
    (RESUME_DIR / filename).write_bytes(contents)
    return f"{settings.PUBLIC_MEDIA_URL.rstrip('/')}/careers/{filename}"


@router.post("/careers/apply", status_code=status.HTTP_201_CREATED)
@limiter.limit("5/minute")
async def apply_to_career(
    request: Request,
    career_id: uuid.UUID = Form(...),
    full_name: str = Form(...),
    email: str = Form(...),
    phone: str = Form(...),
    current_location: str | None = Form(None),
    highest_qualification: str | None = Form(None),
    years_experience: str | None = Form(None),
    cover_letter: str | None = Form(None),
    portfolio_url: str | None = Form(None),
    source: str | None = Form(None),
    resume: UploadFile | None = File(None),
    db: Session = Depends(get_db),
):
    job = db.get(CareerOpening, career_id)
    if not job or not job.is_published or job.deleted_at is not None:
        raise HTTPException(status_code=400, detail="This career opening is not available")

    try:
        data = CareerApplicationCreate(
            career_id=career_id,
            full_name=full_name,
            email=email,
            phone=phone,
            current_location=current_location,
            highest_qualification=highest_qualification,
            years_experience=years_experience,
            cover_letter=cover_letter,
            portfolio_url=portfolio_url,
            source=source,
        )
    except ValueError:
        raise HTTPException(status_code=422, detail="Please check the application details and try again")

    resume_url = None
    if resume is not None:
        contents = await resume.read()
        resume_url = _save_resume(resume, contents)

    application = CareerApplication(
        career_id=job.id,
        career_title=job.title,
        full_name=data.full_name.strip(),
        email=str(data.email),
        phone=data.phone.strip(),
        current_location=data.current_location,
        highest_qualification=data.highest_qualification,
        years_experience=data.years_experience,
        cover_letter=data.cover_letter,
        portfolio_url=data.portfolio_url,
        resume_url=resume_url,
        source=data.source or "careers",
    )
    db.add(application)
    db.commit()
    return {"message": "Thank you for applying. Our team will review your application and contact you if your profile matches."}

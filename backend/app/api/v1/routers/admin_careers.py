import uuid

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.api.v1.routers.admin_helpers import apply_update
from app.core.database import get_db
from app.core.deps import require_admin
from app.models.career import CareerApplication, CareerOpening
from app.models.user import AdminUser
from app.schemas.career import (
    CareerApplicationOut,
    CareerApplicationUpdate,
    CareerOpeningCreate,
    CareerOpeningDetailOut,
    CareerOpeningListOut,
    CareerOpeningUpdate,
)
from app.schemas.common import Message, Paginated
from app.utils.audit import record_audit
from app.utils.pagination import paginate
from app.utils.slug import unique_slug
from app.utils.time import utcnow

router = APIRouter(prefix="/admin", tags=["Admin Careers"], dependencies=[Depends(require_admin)])


def _ip(request: Request) -> str | None:
    return request.client.host if request.client else None


def _opening_or_404(db: Session, opening_id: uuid.UUID) -> CareerOpening:
    job = db.get(CareerOpening, opening_id)
    if not job or job.deleted_at is not None:
        raise HTTPException(status_code=404, detail="Career opening not found")
    return job


# ---------------- Career openings ----------------
@router.get("/careers", response_model=Paginated[CareerOpeningListOut])
def admin_careers(
    db: Session = Depends(get_db),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: str | None = None,
    status: str | None = None,
    department: str | None = None,
):
    stmt = select(CareerOpening).where(CareerOpening.deleted_at.is_(None))
    if search:
        like = f"%{search}%"
        stmt = stmt.where(
            or_(
                CareerOpening.title.ilike(like),
                CareerOpening.slug.ilike(like),
                CareerOpening.department.ilike(like),
            )
        )
    if status == "published":
        stmt = stmt.where(CareerOpening.is_published.is_(True))
    elif status == "draft":
        stmt = stmt.where(CareerOpening.is_published.is_(False))
    elif status == "featured":
        stmt = stmt.where(CareerOpening.is_featured.is_(True))
    if department:
        stmt = stmt.where(CareerOpening.department == department)
    stmt = stmt.order_by(
        CareerOpening.is_featured.desc(),
        CareerOpening.display_order,
        CareerOpening.created_at.desc(),
    )
    return paginate(db, stmt, page, page_size, CareerOpeningListOut)


@router.get("/careers/{opening_id}", response_model=CareerOpeningDetailOut)
def admin_career_detail(opening_id: uuid.UUID, db: Session = Depends(get_db)):
    job = _opening_or_404(db, opening_id)
    payload = CareerOpeningDetailOut.model_validate(job)
    payload.applications_count = db.execute(
        select(func.count()).select_from(CareerApplication).where(CareerApplication.career_id == job.id)
    ).scalar_one()
    return payload


@router.post("/careers", response_model=CareerOpeningDetailOut, status_code=201)
def create_career(
    data: CareerOpeningCreate,
    request: Request,
    db: Session = Depends(get_db),
    user: AdminUser = Depends(require_admin),
):
    job = CareerOpening(**data.model_dump(exclude={"slug"}))
    job.slug = unique_slug(db, CareerOpening, data.title, data.slug)
    db.add(job)
    record_audit(db, user, "CREATE", "career_opening", None, {"title": job.title}, _ip(request))
    db.commit()
    db.refresh(job)
    return CareerOpeningDetailOut.model_validate(job)


@router.put("/careers/{opening_id}", response_model=CareerOpeningDetailOut)
def update_career(
    opening_id: uuid.UUID,
    data: CareerOpeningUpdate,
    request: Request,
    db: Session = Depends(get_db),
    user: AdminUser = Depends(require_admin),
):
    job = _opening_or_404(db, opening_id)
    payload = data.model_dump(exclude_unset=True)
    if payload.get("slug") or payload.get("title"):
        job.slug = unique_slug(
            db,
            CareerOpening,
            payload.get("title") or job.title,
            payload.get("slug") or job.slug,
            job.id,
        )
    apply_update(job, data)
    record_audit(db, user, "UPDATE", "career_opening", job.id, {"title": job.title}, _ip(request))
    db.commit()
    db.refresh(job)
    result = CareerOpeningDetailOut.model_validate(job)
    result.applications_count = db.execute(
        select(func.count()).select_from(CareerApplication).where(CareerApplication.career_id == job.id)
    ).scalar_one()
    return result


@router.delete("/careers/{opening_id}", response_model=Message)
def delete_career(
    opening_id: uuid.UUID,
    request: Request,
    db: Session = Depends(get_db),
    user: AdminUser = Depends(require_admin),
):
    job = _opening_or_404(db, opening_id)
    job.deleted_at = utcnow()
    job.is_published = False
    record_audit(db, user, "DELETE", "career_opening", job.id, {"title": job.title}, _ip(request))
    db.commit()
    return Message(message="Career opening moved to trash")


# ---------------- Career applications ----------------
@router.get("/career-applications", response_model=Paginated[CareerApplicationOut])
def admin_applications(
    db: Session = Depends(get_db),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status: str | None = None,
    career_id: uuid.UUID | None = None,
    search: str | None = None,
):
    stmt = select(CareerApplication)
    if status:
        stmt = stmt.where(CareerApplication.status == status)
    if career_id:
        stmt = stmt.where(CareerApplication.career_id == career_id)
    if search:
        like = f"%{search}%"
        stmt = stmt.where(
            or_(
                CareerApplication.full_name.ilike(like),
                CareerApplication.email.ilike(like),
                CareerApplication.phone.ilike(like),
                CareerApplication.career_title.ilike(like),
            )
        )
    stmt = stmt.order_by(CareerApplication.created_at.desc())
    return paginate(db, stmt, page, page_size, CareerApplicationOut)


@router.get("/career-applications/stats")
def application_stats(db: Session = Depends(get_db)):
    rows = db.execute(
        select(CareerApplication.status, func.count()).group_by(CareerApplication.status)
    ).all()
    by_status = {status: count for status, count in rows}
    total = db.execute(select(func.count()).select_from(CareerApplication)).scalar_one()
    return {"total": total, "by_status": by_status}


@router.get("/career-applications/{application_id}", response_model=CareerApplicationOut)
def admin_application_detail(application_id: uuid.UUID, db: Session = Depends(get_db)):
    application = db.get(CareerApplication, application_id)
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    return CareerApplicationOut.model_validate(application)


@router.put("/career-applications/{application_id}", response_model=CareerApplicationOut)
def update_application(
    application_id: uuid.UUID,
    data: CareerApplicationUpdate,
    request: Request,
    db: Session = Depends(get_db),
    user: AdminUser = Depends(require_admin),
):
    application = db.get(CareerApplication, application_id)
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    apply_update(application, data)
    record_audit(
        db,
        user,
        "UPDATE",
        "career_application",
        application.id,
        {"status": application.status},
        _ip(request),
    )
    db.commit()
    db.refresh(application)
    return CareerApplicationOut.model_validate(application)


@router.delete("/career-applications/{application_id}", response_model=Message)
def delete_application(
    application_id: uuid.UUID,
    request: Request,
    db: Session = Depends(get_db),
    user: AdminUser = Depends(require_admin),
):
    application = db.get(CareerApplication, application_id)
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    db.delete(application)
    record_audit(db, user, "DELETE", "career_application", application_id, {}, _ip(request))
    db.commit()
    return Message(message="Application deleted")

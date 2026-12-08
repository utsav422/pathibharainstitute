import uuid
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.limiter import limiter
from app.models.content import (
    Course,
    GalleryAlbum,
    GalleryCategory,
    GalleryMedia,
    Service,
)
from app.models.site import (
    ContactInformation,
    HomepageSection,
    Inquiry,
    Notice,
    SiteSetting,
    Testimonial,
)
from app.schemas.common import Paginated
from app.schemas.content import (
    CategoryOut,
    GalleryAlbumOut,
    GalleryMediaOut,
)
from app.schemas.site import (
    ContactInfoOut,
    HomepageSectionOut,
    InquiryCreate,
    NoticeOut,
    TestimonialOut,
)
from app.utils.pagination import paginate
from app.utils.time import utcnow

router = APIRouter(tags=["Public Site"])


def _active_notice_filters():
    now = utcnow()
    return (
        Notice.is_active.is_(True),
        Notice.deleted_at.is_(None),
        or_(Notice.expires_at.is_(None), Notice.expires_at >= now),
        or_(Notice.published_at.is_(None), Notice.published_at <= now),
    )


@router.get("/notices", response_model=Paginated[NoticeOut])
def list_notices(
    db: Session = Depends(get_db),
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    category: str | None = None,
    search: str | None = None,
):
    stmt = select(Notice).where(*_active_notice_filters())
    if category:
        stmt = stmt.where(Notice.category == category)
    if search:
        like = f"%{search.strip()}%"
        stmt = stmt.where(or_(Notice.title.ilike(like), Notice.short_description.ilike(like)))
    stmt = stmt.order_by(Notice.is_pinned.desc(), Notice.priority.desc(), Notice.published_at.desc())
    return paginate(db, stmt, page, page_size, NoticeOut)


@router.get("/notices/active", response_model=list[NoticeOut])
def active_notices(limit: int = Query(5, ge=1, le=20), db: Session = Depends(get_db)):
    stmt = (
        select(Notice)
        .where(*_active_notice_filters())
        .order_by(Notice.is_pinned.desc(), Notice.priority.desc(), Notice.published_at.desc())
        .limit(limit)
    )
    return [NoticeOut.model_validate(n) for n in db.execute(stmt).scalars().all()]


@router.get("/notices/popups", response_model=list[NoticeOut])
def popup_notices(db: Session = Depends(get_db)):
    now = utcnow()
    stmt = (
        select(Notice)
        .where(
            *_active_notice_filters(),
            Notice.show_as_popup.is_(True),
            or_(Notice.popup_start_at.is_(None), Notice.popup_start_at <= now),
            or_(Notice.popup_end_at.is_(None), Notice.popup_end_at >= now),
        )
        .order_by(Notice.priority.desc(), Notice.published_at.desc())
        .limit(3)
    )
    return [NoticeOut.model_validate(n) for n in db.execute(stmt).scalars().all()]


@router.get("/notices/{slug}", response_model=NoticeOut)
def get_notice(slug: str, db: Session = Depends(get_db)):
    notice = db.execute(
        select(Notice).where(Notice.slug == slug, *_active_notice_filters())
    ).scalar_one_or_none()
    if not notice:
        raise HTTPException(status_code=404, detail="Notice not found")
    return NoticeOut.model_validate(notice)


@router.get("/gallery/categories", response_model=list[CategoryOut])
def gallery_categories(db: Session = Depends(get_db)):
    stmt = (
        select(GalleryCategory)
        .where(GalleryCategory.is_active.is_(True))
        .order_by(GalleryCategory.display_order, GalleryCategory.name)
    )
    return [CategoryOut.model_validate(c) for c in db.execute(stmt).scalars().all()]


@router.get("/gallery/albums", response_model=list[GalleryAlbumOut])
def gallery_albums(category: str | None = None, db: Session = Depends(get_db)):
    stmt = select(GalleryAlbum).where(GalleryAlbum.is_published.is_(True))
    if category:
        stmt = stmt.join(GalleryAlbum.category).where(GalleryCategory.slug == category)
    stmt = stmt.order_by(GalleryAlbum.display_order, GalleryAlbum.created_at.desc())
    return [GalleryAlbumOut.model_validate(a) for a in db.execute(stmt).unique().scalars().all()]


@router.get("/gallery/albums/{slug}", response_model=GalleryAlbumOut)
def gallery_album_detail(slug: str, db: Session = Depends(get_db)):
    album = db.execute(
        select(GalleryAlbum).where(GalleryAlbum.slug == slug, GalleryAlbum.is_published.is_(True))
    ).scalar_one_or_none()
    if not album:
        raise HTTPException(status_code=404, detail="Album not found")
    return GalleryAlbumOut.model_validate(album)


@router.get("/gallery", response_model=Paginated[GalleryMediaOut])
def gallery_media(
    db: Session = Depends(get_db),
    page: int = Query(1, ge=1),
    page_size: int = Query(24, ge=1, le=100),
    category: str | None = None,
    album: str | None = None,
    featured: bool | None = None,
    media_type: str | None = None,
):
    stmt = (
        select(GalleryMedia)
        .join(GalleryAlbum, GalleryMedia.album_id == GalleryAlbum.id)
        .where(GalleryMedia.is_published.is_(True), GalleryAlbum.is_published.is_(True))
    )
    if category:
        stmt = stmt.join(GalleryAlbum.category).where(GalleryCategory.slug == category)
    if album:
        stmt = stmt.where(GalleryAlbum.slug == album)
    if featured is not None:
        stmt = stmt.where(GalleryMedia.is_featured.is_(featured))
    if media_type:
        stmt = stmt.where(GalleryMedia.media_type == media_type)
    stmt = stmt.order_by(GalleryMedia.display_order, GalleryMedia.created_at.desc())
    return paginate(db, stmt, page, page_size, GalleryMediaOut)


@router.get("/testimonials", response_model=list[TestimonialOut])
def testimonials(featured: bool | None = None, db: Session = Depends(get_db)):
    stmt = select(Testimonial).where(Testimonial.is_approved.is_(True))
    if featured is not None:
        stmt = stmt.where(Testimonial.is_featured.is_(featured))
    stmt = stmt.order_by(Testimonial.is_featured.desc(), Testimonial.display_order, Testimonial.created_at.desc())
    return [TestimonialOut.model_validate(t) for t in db.execute(stmt).scalars().all()]


@router.get("/homepage-sections", response_model=list[HomepageSectionOut])
def homepage_sections(db: Session = Depends(get_db)):
    stmt = (
        select(HomepageSection)
        .where(HomepageSection.is_active.is_(True))
        .order_by(HomepageSection.display_order)
    )
    return [HomepageSectionOut.model_validate(s) for s in db.execute(stmt).scalars().all()]


@router.get("/contact", response_model=ContactInfoOut)
def contact_info(db: Session = Depends(get_db)):
    row = db.execute(select(ContactInformation).limit(1)).scalar_one_or_none()
    if not row:
        raise HTTPException(status_code=404, detail="Contact information not configured")
    return ContactInfoOut.model_validate(row)


PUBLIC_SETTING_KEYS = {"site_name", "site_tagline", "site_description", "meta_keywords", "announcement"}


@router.get("/settings", response_model=dict)
def public_settings(db: Session = Depends(get_db)):
    rows = db.execute(select(SiteSetting).where(SiteSetting.key.in_(PUBLIC_SETTING_KEYS))).scalars().all()
    return {r.key: r.value for r in rows}


@router.post("/inquiries", status_code=status.HTTP_201_CREATED)
@limiter.limit("5/minute")
def create_inquiry(request: Request, data: InquiryCreate, db: Session = Depends(get_db)):
    course_title = None
    service_title = None
    course_id = None
    service_id = None
    if data.course_id:
        try:
            cid = uuid.UUID(data.course_id)
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid course reference")
        course = db.get(Course, cid)
        if not course or not course.is_published or course.deleted_at is not None:
            raise HTTPException(status_code=400, detail="Selected course is not available")
        course_id = str(course.id)
        course_title = course.title
    if data.service_id:
        try:
            sid = uuid.UUID(data.service_id)
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid service reference")
        service = db.get(Service, sid)
        if not service or not service.is_published or service.deleted_at is not None:
            raise HTTPException(status_code=400, detail="Selected service is not available")
        service_id = str(service.id)
        service_title = service.title

    inquiry = Inquiry(
        full_name=data.full_name.strip(),
        phone=data.phone.strip(),
        email=str(data.email) if data.email else None,
        course_id=course_id,
        course_title=course_title,
        service_id=service_id,
        service_title=service_title,
        message=data.message,
        source=data.source or "website",
    )
    db.add(inquiry)
    db.commit()
    return {"message": "Thank you! Your inquiry has been received. Our team will contact you shortly."}

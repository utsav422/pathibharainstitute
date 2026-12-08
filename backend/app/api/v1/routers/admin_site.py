import uuid

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_admin, require_super_admin
from app.models.site import (
    ContactInformation,
    HomepageSection,
    Inquiry,
    Notice,
    SiteSetting,
    Testimonial,
)
from app.models.user import AdminUser, AuditLog, Role
from app.schemas.common import Message, Paginated
from app.schemas.site import (
    AuditLogOut,
    ContactInfoOut,
    ContactInfoUpdate,
    HomepageSectionCreate,
    HomepageSectionOut,
    HomepageSectionUpdate,
    InquiryAdminCreate,
    InquiryOut,
    InquiryUpdate,
    NoticeCreate,
    NoticeOut,
    NoticeUpdate,
    SiteSettingOut,
    SiteSettingUpdate,
    SiteSettingUpsert,
    TestimonialCreate,
    TestimonialOut,
    TestimonialUpdate,
)
from app.utils.audit import record_audit
from app.utils.pagination import paginate
from app.utils.slug import unique_slug
from app.utils.time import utcnow

router = APIRouter(prefix="/admin", tags=["Admin Site"], dependencies=[Depends(require_admin)])


def _apply(obj, data):
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(obj, key, value)


# ---------------- Notices ----------------
@router.get("/notices", response_model=Paginated[NoticeOut])
def admin_notices(
    db: Session = Depends(get_db), page: int = Query(1, ge=1), page_size: int = Query(20, ge=1, le=100),
    search: str | None = None, status: str | None = None,
):
    stmt = select(Notice).where(Notice.deleted_at.is_(None))
    if search:
        like = f"%{search}%"
        stmt = stmt.where(or_(Notice.title.ilike(like), Notice.slug.ilike(like)))
    if status == "active":
        stmt = stmt.where(Notice.is_active.is_(True))
    elif status == "inactive":
        stmt = stmt.where(Notice.is_active.is_(False))
    elif status == "popup":
        stmt = stmt.where(Notice.show_as_popup.is_(True))
    stmt = stmt.order_by(Notice.is_pinned.desc(), Notice.priority.desc(), Notice.created_at.desc())
    return paginate(db, stmt, page, page_size, NoticeOut)


@router.get("/notices/{notice_id}", response_model=NoticeOut)
def admin_notice_detail(notice_id: uuid.UUID, db: Session = Depends(get_db)):
    notice = db.get(Notice, notice_id)
    if not notice or notice.deleted_at is not None:
        raise HTTPException(status_code=404, detail="Notice not found")
    return NoticeOut.model_validate(notice)


@router.post("/notices", response_model=NoticeOut, status_code=201)
def create_notice(
    data: NoticeCreate, request: Request, db: Session = Depends(get_db), user: AdminUser = Depends(require_admin)
):
    notice = Notice(**data.model_dump(exclude={"slug"}))
    notice.slug = unique_slug(db, Notice, data.title, data.slug)
    if not notice.published_at:
        notice.published_at = utcnow()
    db.add(notice)
    record_audit(db, user, "CREATE", "notice", None, {"title": notice.title}, request.client.host if request.client else None)
    db.commit()
    db.refresh(notice)
    return NoticeOut.model_validate(notice)


@router.put("/notices/{notice_id}", response_model=NoticeOut)
def update_notice(
    notice_id: uuid.UUID, data: NoticeUpdate, request: Request, db: Session = Depends(get_db),
    user: AdminUser = Depends(require_admin),
):
    notice = db.get(Notice, notice_id)
    if not notice or notice.deleted_at is not None:
        raise HTTPException(status_code=404, detail="Notice not found")
    payload = data.model_dump(exclude_unset=True)
    if payload.get("slug") or payload.get("title"):
        notice.slug = unique_slug(db, Notice, payload.get("title") or notice.title, payload.get("slug") or notice.slug, notice.id)
    _apply(notice, data)
    record_audit(db, user, "UPDATE", "notice", notice.id, {"title": notice.title}, request.client.host if request.client else None)
    db.commit()
    db.refresh(notice)
    return NoticeOut.model_validate(notice)


@router.delete("/notices/{notice_id}", response_model=Message)
def delete_notice(
    notice_id: uuid.UUID, request: Request, db: Session = Depends(get_db), user: AdminUser = Depends(require_admin)
):
    notice = db.get(Notice, notice_id)
    if not notice or notice.deleted_at is not None:
        raise HTTPException(status_code=404, detail="Notice not found")
    notice.deleted_at = utcnow()
    notice.is_active = False
    record_audit(db, user, "DELETE", "notice", notice.id, {"title": notice.title}, request.client.host if request.client else None)
    db.commit()
    return Message(message="Notice deleted")


# ---------------- Inquiries ----------------
@router.get("/inquiries", response_model=Paginated[InquiryOut])
def admin_inquiries(
    db: Session = Depends(get_db), page: int = Query(1, ge=1), page_size: int = Query(20, ge=1, le=100),
    status: str | None = None, search: str | None = None,
):
    stmt = select(Inquiry)
    if status:
        stmt = stmt.where(Inquiry.status == status)
    if search:
        like = f"%{search}%"
        stmt = stmt.where(or_(Inquiry.full_name.ilike(like), Inquiry.phone.ilike(like), Inquiry.email.ilike(like)))
    stmt = stmt.order_by(Inquiry.created_at.desc())
    return paginate(db, stmt, page, page_size, InquiryOut)


@router.get("/inquiries/stats")
def inquiry_stats(db: Session = Depends(get_db)):
    rows = db.execute(select(Inquiry.status, func.count()).group_by(Inquiry.status)).all()
    stats = {status: count for status, count in rows}
    total = db.execute(select(func.count()).select_from(Inquiry)).scalar_one()
    return {"total": total, "by_status": stats}


@router.get("/inquiries/{inquiry_id}", response_model=InquiryOut)
def admin_inquiry_detail(inquiry_id: uuid.UUID, db: Session = Depends(get_db)):
    inquiry = db.get(Inquiry, inquiry_id)
    if not inquiry:
        raise HTTPException(status_code=404, detail="Inquiry not found")
    return InquiryOut.model_validate(inquiry)


@router.post("/inquiries", response_model=InquiryOut, status_code=201)
def admin_create_inquiry(data: InquiryAdminCreate, db: Session = Depends(get_db)):
    inquiry = Inquiry(**data.model_dump())
    db.add(inquiry)
    db.commit()
    db.refresh(inquiry)
    return InquiryOut.model_validate(inquiry)


@router.put("/inquiries/{inquiry_id}", response_model=InquiryOut)
def update_inquiry(
    inquiry_id: uuid.UUID, data: InquiryUpdate, request: Request, db: Session = Depends(get_db),
    user: AdminUser = Depends(require_admin),
):
    inquiry = db.get(Inquiry, inquiry_id)
    if not inquiry:
        raise HTTPException(status_code=404, detail="Inquiry not found")
    _apply(inquiry, data)
    record_audit(db, user, "UPDATE", "inquiry", inquiry.id, {"status": inquiry.status}, request.client.host if request.client else None)
    db.commit()
    db.refresh(inquiry)
    return InquiryOut.model_validate(inquiry)


@router.delete("/inquiries/{inquiry_id}", response_model=Message)
def delete_inquiry(inquiry_id: uuid.UUID, db: Session = Depends(get_db)):
    inquiry = db.get(Inquiry, inquiry_id)
    if not inquiry:
        raise HTTPException(status_code=404, detail="Inquiry not found")
    db.delete(inquiry)
    db.commit()
    return Message(message="Inquiry deleted")


# ---------------- Testimonials ----------------
@router.get("/testimonials", response_model=Paginated[TestimonialOut])
def admin_testimonials(
    db: Session = Depends(get_db), page: int = Query(1, ge=1), page_size: int = Query(20, ge=1, le=100),
    approved: bool | None = None,
):
    stmt = select(Testimonial)
    if approved is not None:
        stmt = stmt.where(Testimonial.is_approved.is_(approved))
    stmt = stmt.order_by(Testimonial.display_order, Testimonial.created_at.desc())
    return paginate(db, stmt, page, page_size, TestimonialOut)


@router.post("/testimonials", response_model=TestimonialOut, status_code=201)
def create_testimonial(
    data: TestimonialCreate, request: Request, db: Session = Depends(get_db), user: AdminUser = Depends(require_admin)
):
    t = Testimonial(**data.model_dump())
    db.add(t)
    record_audit(db, user, "CREATE", "testimonial", None, {"name": t.name}, request.client.host if request.client else None)
    db.commit()
    db.refresh(t)
    return TestimonialOut.model_validate(t)


@router.put("/testimonials/{testimonial_id}", response_model=TestimonialOut)
def update_testimonial(
    testimonial_id: uuid.UUID, data: TestimonialUpdate, request: Request, db: Session = Depends(get_db),
    user: AdminUser = Depends(require_admin),
):
    t = db.get(Testimonial, testimonial_id)
    if not t:
        raise HTTPException(status_code=404, detail="Testimonial not found")
    _apply(t, data)
    record_audit(db, user, "UPDATE", "testimonial", t.id, {}, request.client.host if request.client else None)
    db.commit()
    db.refresh(t)
    return TestimonialOut.model_validate(t)


@router.delete("/testimonials/{testimonial_id}", response_model=Message)
def delete_testimonial(testimonial_id: uuid.UUID, db: Session = Depends(get_db)):
    t = db.get(Testimonial, testimonial_id)
    if not t:
        raise HTTPException(status_code=404, detail="Testimonial not found")
    db.delete(t)
    db.commit()
    return Message(message="Testimonial deleted")


# ---------------- Contact Information ----------------
@router.get("/contact", response_model=ContactInfoOut)
def admin_contact_get(db: Session = Depends(get_db)):
    row = db.execute(select(ContactInformation).limit(1)).scalar_one_or_none()
    if not row:
        row = ContactInformation(
            address="Thana Road, Damak-6, Jhapa, Nepal",
            phone="+977 9709162274",
            telephone="023-580310",
            website="pathibharainstitute.org.np",
        )
        db.add(row)
        db.commit()
        db.refresh(row)
    return ContactInfoOut.model_validate(row)


@router.put("/contact", response_model=ContactInfoOut)
def admin_contact_update(
    data: ContactInfoUpdate, request: Request, db: Session = Depends(get_db), user: AdminUser = Depends(require_admin)
):
    row = db.execute(select(ContactInformation).limit(1)).scalar_one_or_none()
    if not row:
        row = ContactInformation()
        db.add(row)
    _apply(row, data)
    record_audit(db, user, "UPDATE", "contact_information", row.id, {}, request.client.host if request.client else None)
    db.commit()
    db.refresh(row)
    return ContactInfoOut.model_validate(row)


# ---------------- Homepage Sections ----------------
@router.get("/homepage-sections", response_model=list[HomepageSectionOut])
def admin_homepage_sections(db: Session = Depends(get_db)):
    stmt = select(HomepageSection).order_by(HomepageSection.display_order)
    return [HomepageSectionOut.model_validate(s) for s in db.execute(stmt).scalars().all()]


@router.post("/homepage-sections", response_model=HomepageSectionOut, status_code=201)
def create_homepage_section(
    data: HomepageSectionCreate, request: Request, db: Session = Depends(get_db), user: AdminUser = Depends(require_admin)
):
    existing = db.execute(select(HomepageSection).where(HomepageSection.key == data.key)).scalar_one_or_none()
    if existing:
        raise HTTPException(status_code=400, detail="A section with this key already exists")
    section = HomepageSection(**data.model_dump())
    db.add(section)
    record_audit(db, user, "CREATE", "homepage_section", None, {"key": data.key}, request.client.host if request.client else None)
    db.commit()
    db.refresh(section)
    return HomepageSectionOut.model_validate(section)


@router.put("/homepage-sections/{section_id}", response_model=HomepageSectionOut)
def update_homepage_section(
    section_id: uuid.UUID, data: HomepageSectionUpdate, request: Request, db: Session = Depends(get_db),
    user: AdminUser = Depends(require_admin),
):
    section = db.get(HomepageSection, section_id)
    if not section:
        raise HTTPException(status_code=404, detail="Section not found")
    _apply(section, data)
    record_audit(db, user, "UPDATE", "homepage_section", section.id, {"key": section.key}, request.client.host if request.client else None)
    db.commit()
    db.refresh(section)
    return HomepageSectionOut.model_validate(section)


@router.delete("/homepage-sections/{section_id}", response_model=Message)
def delete_homepage_section(section_id: uuid.UUID, db: Session = Depends(get_db)):
    section = db.get(HomepageSection, section_id)
    if not section:
        raise HTTPException(status_code=404, detail="Section not found")
    db.delete(section)
    db.commit()
    return Message(message="Section deleted")


# ---------------- Site Settings ----------------
@router.get("/settings", response_model=list[SiteSettingOut])
def admin_settings(db: Session = Depends(get_db)):
    stmt = select(SiteSetting).order_by(SiteSetting.key)
    return [SiteSettingOut.model_validate(s) for s in db.execute(stmt).scalars().all()]


@router.post("/settings", response_model=SiteSettingOut, status_code=201)
def upsert_setting(
    data: SiteSettingUpsert, request: Request, db: Session = Depends(get_db), user: AdminUser = Depends(require_admin)
):
    row = db.execute(select(SiteSetting).where(SiteSetting.key == data.key)).scalar_one_or_none()
    if row is None:
        row = SiteSetting(**data.model_dump())
        db.add(row)
        action = "CREATE"
    else:
        row.value = data.value
        if data.description is not None:
            row.description = data.description
        action = "UPDATE"
    record_audit(db, user, action, "site_setting", None, {"key": data.key}, request.client.host if request.client else None)
    db.commit()
    db.refresh(row)
    return SiteSettingOut.model_validate(row)


@router.put("/settings/{setting_id}", response_model=SiteSettingOut)
def update_setting(
    setting_id: uuid.UUID, data: SiteSettingUpdate, db: Session = Depends(get_db),
    user: AdminUser = Depends(require_admin),
):
    row = db.get(SiteSetting, setting_id)
    if not row:
        raise HTTPException(status_code=404, detail="Setting not found")
    _apply(row, data)
    db.commit()
    db.refresh(row)
    return SiteSettingOut.model_validate(row)


@router.delete("/settings/{setting_id}", response_model=Message)
def delete_setting(setting_id: uuid.UUID, db: Session = Depends(get_db)):
    row = db.get(SiteSetting, setting_id)
    if not row:
        raise HTTPException(status_code=404, detail="Setting not found")
    db.delete(row)
    db.commit()
    return Message(message="Setting deleted")


# ---------------- Audit Logs ----------------
@router.get("/audit-logs", response_model=Paginated[AuditLogOut])
def audit_logs(
    db: Session = Depends(get_db), page: int = Query(1, ge=1), page_size: int = Query(30, ge=1, le=100),
    entity_type: str | None = None, action: str | None = None,
):
    stmt = select(AuditLog)
    if entity_type:
        stmt = stmt.where(AuditLog.entity_type == entity_type)
    if action:
        stmt = stmt.where(AuditLog.action == action)
    stmt = stmt.order_by(AuditLog.created_at.desc())
    return paginate(db, stmt, page, page_size, AuditLogOut)

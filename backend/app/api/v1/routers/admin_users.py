import uuid

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user, require_admin, require_super_admin
from app.core.security import hash_password
from app.models.career import CareerApplication, CareerOpening
from app.models.content import BlogPost, Course, GalleryMedia, Service
from app.models.site import Inquiry, Notice
from app.models.user import AdminUser, AuditLog, Role
from app.schemas.auth import AdminUserCreate, AdminUserUpdate, RoleOut, UserOut
from app.schemas.common import Message, Paginated
from app.utils.audit import record_audit
from app.utils.pagination import paginate
from app.utils.time import utcnow

router = APIRouter(prefix="/admin", tags=["Admin Users & Dashboard"])


@router.get("/roles", response_model=list[RoleOut], dependencies=[Depends(require_admin)])
def list_roles(db: Session = Depends(get_db)):
    return [RoleOut.model_validate(r) for r in db.execute(select(Role).order_by(Role.name)).scalars().all()]


@router.get("/users", response_model=Paginated[UserOut], dependencies=[Depends(require_super_admin)])
def list_users(
    db: Session = Depends(get_db), page: int = Query(1, ge=1), page_size: int = Query(20, ge=1, le=100),
    search: str | None = None,
):
    stmt = select(AdminUser).where(AdminUser.deleted_at.is_(None))
    if search:
        like = f"%{search}%"
        stmt = stmt.where(AdminUser.email.ilike(like) | AdminUser.full_name.ilike(like))
    stmt = stmt.order_by(AdminUser.created_at.desc())
    return paginate(db, stmt, page, page_size, UserOut)


@router.post("/users", response_model=UserOut, status_code=201, dependencies=[Depends(require_super_admin)])
def create_user(
    data: AdminUserCreate, request: Request, db: Session = Depends(get_db), actor: AdminUser = Depends(require_super_admin)
):
    email = data.email.lower()
    if db.execute(select(AdminUser).where(AdminUser.email == email)).scalar_one_or_none():
        raise HTTPException(status_code=400, detail="An account with this email already exists")
    role = db.execute(select(Role).where(Role.name == data.role_name)).scalar_one_or_none()
    if not role:
        raise HTTPException(status_code=400, detail="Invalid role")
    user = AdminUser(
        email=email,
        full_name=data.full_name.strip(),
        hashed_password=hash_password(data.password),
        role_id=role.id,
    )
    db.add(user)
    record_audit(db, actor, "CREATE", "admin_user", None, {"email": email}, request.client.host if request.client else None)
    db.commit()
    db.refresh(user)
    return UserOut.model_validate(user)


@router.put("/users/{user_id}", response_model=UserOut, dependencies=[Depends(require_super_admin)])
def update_user(
    user_id: uuid.UUID, data: AdminUserUpdate, request: Request, db: Session = Depends(get_db),
    actor: AdminUser = Depends(require_super_admin),
):
    user = db.get(AdminUser, user_id)
    if not user or user.deleted_at is not None:
        raise HTTPException(status_code=404, detail="User not found")
    if data.full_name is not None:
        user.full_name = data.full_name.strip()
    if data.password:
        user.hashed_password = hash_password(data.password)
    if data.is_active is not None:
        if user.id == actor.id and data.is_active is False:
            raise HTTPException(status_code=400, detail="You cannot deactivate your own account")
        user.is_active = data.is_active
    if data.role_name is not None:
        role = db.execute(select(Role).where(Role.name == data.role_name)).scalar_one_or_none()
        if not role:
            raise HTTPException(status_code=400, detail="Invalid role")
        if user.id == actor.id and role.name != "SUPER_ADMIN":
            raise HTTPException(status_code=400, detail="You cannot remove your own super admin role")
        user.role_id = role.id
    record_audit(db, actor, "UPDATE", "admin_user", user.id, {"email": user.email}, request.client.host if request.client else None)
    db.commit()
    db.refresh(user)
    return UserOut.model_validate(user)


@router.delete("/users/{user_id}", response_model=Message, dependencies=[Depends(require_super_admin)])
def delete_user(
    user_id: uuid.UUID, request: Request, db: Session = Depends(get_db), actor: AdminUser = Depends(require_super_admin)
):
    user = db.get(AdminUser, user_id)
    if not user or user.deleted_at is not None:
        raise HTTPException(status_code=404, detail="User not found")
    if user.id == actor.id:
        raise HTTPException(status_code=400, detail="You cannot delete your own account")
    user.deleted_at = utcnow()
    user.is_active = False
    record_audit(db, actor, "DELETE", "admin_user", user.id, {"email": user.email}, request.client.host if request.client else None)
    db.commit()
    return Message(message="User deactivated and removed")


@router.get("/stats", dependencies=[Depends(require_admin)])
def dashboard_stats(db: Session = Depends(get_db)):
    def count(model, *conditions):
        return db.execute(select(func.count()).select_from(model).where(*conditions)).scalar_one()

    stats = {
        "courses": {
            "total": count(Course, Course.deleted_at.is_(None)),
            "active": count(Course, Course.deleted_at.is_(None), Course.is_published.is_(True)),
        },
        "services": {
            "total": count(Service, Service.deleted_at.is_(None)),
            "active": count(Service, Service.deleted_at.is_(None), Service.is_published.is_(True)),
        },
        "blog_posts": {
            "total": count(BlogPost, BlogPost.deleted_at.is_(None)),
            "published": count(BlogPost, BlogPost.deleted_at.is_(None), BlogPost.status == "published"),
        },
        "gallery_media": {"total": count(GalleryMedia)},
        "notices": {"active": count(Notice, Notice.deleted_at.is_(None), Notice.is_active.is_(True))},
        "inquiries": {
            "total": count(Inquiry),
            "pending": count(Inquiry, Inquiry.status == "new"),
        },
        "careers": {
            "total": count(CareerOpening, CareerOpening.deleted_at.is_(None)),
            "published": count(
                CareerOpening, CareerOpening.deleted_at.is_(None), CareerOpening.is_published.is_(True)
            ),
        },
        "career_applications": {
            "total": count(CareerApplication),
            "pending": count(CareerApplication, CareerApplication.status == "new"),
        },
    }

    recent_inquiries = db.execute(select(Inquiry).order_by(Inquiry.created_at.desc()).limit(5)).scalars().all()
    recent_audit = db.execute(select(AuditLog).order_by(AuditLog.created_at.desc()).limit(8)).scalars().all()
    stats["recent_inquiries"] = [
        {
            "id": str(i.id),
            "full_name": i.full_name,
            "phone": i.phone,
            "course_title": i.course_title,
            "status": i.status,
            "created_at": i.created_at.isoformat() if i.created_at else None,
        }
        for i in recent_inquiries
    ]
    stats["recent_activity"] = [
        {
            "id": str(a.id),
            "user_email": a.user_email,
            "action": a.action,
            "entity_type": a.entity_type,
            "created_at": a.created_at.isoformat() if a.created_at else None,
        }
        for a in recent_audit
    ]
    return stats

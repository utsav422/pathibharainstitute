import uuid

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import require_admin
from app.models.content import (
    BlogCategory,
    BlogPost,
    Course,
    CourseCategory,
    CourseModule,
    GalleryAlbum,
    GalleryCategory,
    GalleryMedia,
    Service,
    ServiceCategory,
)
from app.models.user import AdminUser
from app.schemas.common import Message, Paginated
from app.schemas.content import (
    BlogPostCreate,
    BlogPostDetailOut,
    BlogPostListOut,
    BlogPostUpdate,
    CategoryCreate,
    CategoryOut,
    CategoryUpdate,
    CourseCreate,
    CourseDetailOut,
    CourseListOut,
    CourseUpdate,
    GalleryAlbumCreate,
    GalleryAlbumOut,
    GalleryAlbumUpdate,
    GalleryMediaCreate,
    GalleryMediaOut,
    GalleryMediaUpdate,
    ServiceCreate,
    ServiceDetailOut,
    ServiceListOut,
    ServiceUpdate,
)
from app.utils.audit import record_audit
from app.utils.pagination import paginate
from app.utils.slug import unique_slug
from app.utils.time import utcnow
from app.api.v1.routers.admin_helpers import apply_update, ensure_exists, replace_modules

router = APIRouter(prefix="/admin", tags=["Admin Catalog"], dependencies=[Depends(require_admin)])


def _user_id(user: AdminUser) -> str:
    return str(user.id)


def _ip(request: Request) -> str | None:
    return request.client.host if request.client else None


# ---------------- Course Categories ----------------
@router.get("/course-categories", response_model=Paginated[CategoryOut])
def admin_course_categories(
    db: Session = Depends(get_db),
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
    search: str | None = None,
):
    stmt = select(CourseCategory)
    if search:
        stmt = stmt.where(CourseCategory.name.ilike(f"%{search}%"))
    stmt = stmt.order_by(CourseCategory.display_order, CourseCategory.name)
    return paginate(db, stmt, page, page_size, CategoryOut)


@router.post("/course-categories", response_model=CategoryOut, status_code=201)
def create_course_category(
    data: CategoryCreate, request: Request, db: Session = Depends(get_db), user: AdminUser = Depends(require_admin)
):
    cat = CourseCategory(**data.model_dump(exclude={"slug"}))
    cat.slug = unique_slug(db, CourseCategory, data.name, data.slug)
    db.add(cat)
    record_audit(db, user, "CREATE", "course_category", None, {"name": data.name}, _ip(request))
    db.commit()
    db.refresh(cat)
    return CategoryOut.model_validate(cat)


@router.put("/course-categories/{cat_id}", response_model=CategoryOut)
def update_course_category(
    cat_id: uuid.UUID, data: CategoryUpdate, request: Request, db: Session = Depends(get_db),
    user: AdminUser = Depends(require_admin),
):
    cat = db.get(CourseCategory, cat_id)
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    payload = data.model_dump(exclude_unset=True)
    if payload.get("slug") or payload.get("name"):
        cat.slug = unique_slug(db, CourseCategory, payload.get("name") or cat.name, payload.get("slug") or cat.slug, cat.id)
    apply_update(cat, data)
    record_audit(db, user, "UPDATE", "course_category", cat.id, {"name": cat.name}, _ip(request))
    db.commit()
    db.refresh(cat)
    return CategoryOut.model_validate(cat)


@router.delete("/course-categories/{cat_id}", response_model=Message)
def delete_course_category(
    cat_id: uuid.UUID, request: Request, db: Session = Depends(get_db), user: AdminUser = Depends(require_admin)
):
    cat = db.get(CourseCategory, cat_id)
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    in_use = db.execute(select(func.count()).select_from(Course).where(Course.category_id == cat_id)).scalar_one()
    if in_use:
        raise HTTPException(status_code=400, detail="Cannot delete a category that has courses")
    db.delete(cat)
    record_audit(db, user, "DELETE", "course_category", cat_id, {"name": cat.name}, _ip(request))
    db.commit()
    return Message(message="Category deleted")


# ---------------- Courses ----------------
@router.get("/courses", response_model=Paginated[CourseListOut])
def admin_courses(
    db: Session = Depends(get_db),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: str | None = None,
    status: str | None = None,
    category: str | None = None,
):
    stmt = select(Course).where(Course.deleted_at.is_(None))
    if search:
        like = f"%{search}%"
        stmt = stmt.where(or_(Course.title.ilike(like), Course.slug.ilike(like)))
    if status == "published":
        stmt = stmt.where(Course.is_published.is_(True))
    elif status == "draft":
        stmt = stmt.where(Course.is_published.is_(False))
    if category:
        stmt = stmt.join(Course.category).where(CourseCategory.slug == category)
    stmt = stmt.order_by(Course.display_order, Course.created_at.desc())
    return paginate(db, stmt, page, page_size, CourseListOut)


@router.get("/courses/{course_id}", response_model=CourseDetailOut)
def admin_course_detail(course_id: uuid.UUID, db: Session = Depends(get_db)):
    course = db.get(Course, course_id)
    if not course or course.deleted_at is not None:
        raise HTTPException(status_code=404, detail="Course not found")
    return CourseDetailOut.model_validate(course)


@router.post("/courses", response_model=CourseDetailOut, status_code=201)
def create_course(
    data: CourseCreate, request: Request, db: Session = Depends(get_db), user: AdminUser = Depends(require_admin)
):
    ensure_exists(db, CourseCategory, data.category_id, "Category")
    payload = data.model_dump(exclude={"slug", "modules"})
    course = Course(**payload)
    course.slug = unique_slug(db, Course, data.title, data.slug)
    db.add(course)
    db.flush()
    replace_modules(db, course, data.modules)
    record_audit(db, user, "CREATE", "course", course.id, {"title": course.title}, _ip(request))
    db.commit()
    db.refresh(course)
    return CourseDetailOut.model_validate(course)


@router.put("/courses/{course_id}", response_model=CourseDetailOut)
def update_course(
    course_id: uuid.UUID, data: CourseUpdate, request: Request, db: Session = Depends(get_db),
    user: AdminUser = Depends(require_admin),
):
    course = db.get(Course, course_id)
    if not course or course.deleted_at is not None:
        raise HTTPException(status_code=404, detail="Course not found")
    if data.category_id is not None:
        ensure_exists(db, CourseCategory, data.category_id, "Category")
    payload = data.model_dump(exclude_unset=True)
    if payload.get("slug") or payload.get("title"):
        course.slug = unique_slug(db, Course, payload.get("title") or course.title, payload.get("slug") or course.slug, course.id)
    apply_update(course, data)
    if data.modules is not None:
        replace_modules(db, course, data.modules)
    record_audit(db, user, "UPDATE", "course", course.id, {"title": course.title}, _ip(request))
    db.commit()
    db.refresh(course)
    return CourseDetailOut.model_validate(course)


@router.delete("/courses/{course_id}", response_model=Message)
def delete_course(
    course_id: uuid.UUID, request: Request, db: Session = Depends(get_db), user: AdminUser = Depends(require_admin)
):
    course = db.get(Course, course_id)
    if not course or course.deleted_at is not None:
        raise HTTPException(status_code=404, detail="Course not found")
    course.deleted_at = utcnow()
    course.is_published = False
    record_audit(db, user, "DELETE", "course", course.id, {"title": course.title}, _ip(request))
    db.commit()
    return Message(message="Course moved to trash")


# ---------------- Service Categories ----------------
@router.get("/service-categories", response_model=Paginated[CategoryOut])
def admin_service_categories(
    db: Session = Depends(get_db), page: int = Query(1, ge=1), page_size: int = Query(50, ge=1, le=100),
    search: str | None = None,
):
    stmt = select(ServiceCategory)
    if search:
        stmt = stmt.where(ServiceCategory.name.ilike(f"%{search}%"))
    stmt = stmt.order_by(ServiceCategory.display_order, ServiceCategory.name)
    return paginate(db, stmt, page, page_size, CategoryOut)


@router.post("/service-categories", response_model=CategoryOut, status_code=201)
def create_service_category(
    data: CategoryCreate, request: Request, db: Session = Depends(get_db), user: AdminUser = Depends(require_admin)
):
    cat = ServiceCategory(**data.model_dump(exclude={"slug"}))
    cat.slug = unique_slug(db, ServiceCategory, data.name, data.slug)
    db.add(cat)
    record_audit(db, user, "CREATE", "service_category", None, {"name": data.name}, _ip(request))
    db.commit()
    db.refresh(cat)
    return CategoryOut.model_validate(cat)


@router.put("/service-categories/{cat_id}", response_model=CategoryOut)
def update_service_category(
    cat_id: uuid.UUID, data: CategoryUpdate, request: Request, db: Session = Depends(get_db),
    user: AdminUser = Depends(require_admin),
):
    cat = db.get(ServiceCategory, cat_id)
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    payload = data.model_dump(exclude_unset=True)
    if payload.get("slug") or payload.get("name"):
        cat.slug = unique_slug(db, ServiceCategory, payload.get("name") or cat.name, payload.get("slug") or cat.slug, cat.id)
    apply_update(cat, data)
    record_audit(db, user, "UPDATE", "service_category", cat.id, {"name": cat.name}, _ip(request))
    db.commit()
    db.refresh(cat)
    return CategoryOut.model_validate(cat)


@router.delete("/service-categories/{cat_id}", response_model=Message)
def delete_service_category(
    cat_id: uuid.UUID, request: Request, db: Session = Depends(get_db), user: AdminUser = Depends(require_admin)
):
    cat = db.get(ServiceCategory, cat_id)
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    in_use = db.execute(select(func.count()).select_from(Service).where(Service.category_id == cat_id)).scalar_one()
    if in_use:
        raise HTTPException(status_code=400, detail="Cannot delete a category that has services")
    db.delete(cat)
    record_audit(db, user, "DELETE", "service_category", cat_id, {"name": cat.name}, _ip(request))
    db.commit()
    return Message(message="Category deleted")


# ---------------- Services ----------------
@router.get("/services", response_model=Paginated[ServiceListOut])
def admin_services(
    db: Session = Depends(get_db), page: int = Query(1, ge=1), page_size: int = Query(20, ge=1, le=100),
    search: str | None = None, status: str | None = None,
):
    stmt = select(Service).where(Service.deleted_at.is_(None))
    if search:
        like = f"%{search}%"
        stmt = stmt.where(or_(Service.title.ilike(like), Service.slug.ilike(like)))
    if status == "published":
        stmt = stmt.where(Service.is_published.is_(True))
    elif status == "draft":
        stmt = stmt.where(Service.is_published.is_(False))
    stmt = stmt.order_by(Service.display_order, Service.created_at.desc())
    return paginate(db, stmt, page, page_size, ServiceListOut)


@router.get("/services/{service_id}", response_model=ServiceDetailOut)
def admin_service_detail(service_id: uuid.UUID, db: Session = Depends(get_db)):
    service = db.get(Service, service_id)
    if not service or service.deleted_at is not None:
        raise HTTPException(status_code=404, detail="Service not found")
    return ServiceDetailOut.model_validate(service)


@router.post("/services", response_model=ServiceDetailOut, status_code=201)
def create_service(
    data: ServiceCreate, request: Request, db: Session = Depends(get_db), user: AdminUser = Depends(require_admin)
):
    ensure_exists(db, ServiceCategory, data.category_id, "Category")
    service = Service(**data.model_dump(exclude={"slug"}))
    service.slug = unique_slug(db, Service, data.title, data.slug)
    db.add(service)
    record_audit(db, user, "CREATE", "service", None, {"title": data.title}, _ip(request))
    db.commit()
    db.refresh(service)
    return ServiceDetailOut.model_validate(service)


@router.put("/services/{service_id}", response_model=ServiceDetailOut)
def update_service(
    service_id: uuid.UUID, data: ServiceUpdate, request: Request, db: Session = Depends(get_db),
    user: AdminUser = Depends(require_admin),
):
    service = db.get(Service, service_id)
    if not service or service.deleted_at is not None:
        raise HTTPException(status_code=404, detail="Service not found")
    if data.category_id is not None:
        ensure_exists(db, ServiceCategory, data.category_id, "Category")
    payload = data.model_dump(exclude_unset=True)
    if payload.get("slug") or payload.get("title"):
        service.slug = unique_slug(db, Service, payload.get("title") or service.title, payload.get("slug") or service.slug, service.id)
    apply_update(service, data)
    record_audit(db, user, "UPDATE", "service", service.id, {"title": service.title}, _ip(request))
    db.commit()
    db.refresh(service)
    return ServiceDetailOut.model_validate(service)


@router.delete("/services/{service_id}", response_model=Message)
def delete_service(
    service_id: uuid.UUID, request: Request, db: Session = Depends(get_db), user: AdminUser = Depends(require_admin)
):
    service = db.get(Service, service_id)
    if not service or service.deleted_at is not None:
        raise HTTPException(status_code=404, detail="Service not found")
    service.deleted_at = utcnow()
    service.is_published = False
    record_audit(db, user, "DELETE", "service", service.id, {"title": service.title}, _ip(request))
    db.commit()
    return Message(message="Service moved to trash")


# ---------------- Blog Categories ----------------
@router.get("/blog-categories", response_model=Paginated[CategoryOut])
def admin_blog_categories(
    db: Session = Depends(get_db), page: int = Query(1, ge=1), page_size: int = Query(50, ge=1, le=100),
    search: str | None = None,
):
    stmt = select(BlogCategory)
    if search:
        stmt = stmt.where(BlogCategory.name.ilike(f"%{search}%"))
    stmt = stmt.order_by(BlogCategory.display_order, BlogCategory.name)
    return paginate(db, stmt, page, page_size, CategoryOut)


@router.post("/blog-categories", response_model=CategoryOut, status_code=201)
def create_blog_category(
    data: CategoryCreate, request: Request, db: Session = Depends(get_db), user: AdminUser = Depends(require_admin)
):
    cat = BlogCategory(**data.model_dump(exclude={"slug"}))
    cat.slug = unique_slug(db, BlogCategory, data.name, data.slug)
    db.add(cat)
    record_audit(db, user, "CREATE", "blog_category", None, {"name": data.name}, _ip(request))
    db.commit()
    db.refresh(cat)
    return CategoryOut.model_validate(cat)


@router.put("/blog-categories/{cat_id}", response_model=CategoryOut)
def update_blog_category(
    cat_id: uuid.UUID, data: CategoryUpdate, request: Request, db: Session = Depends(get_db),
    user: AdminUser = Depends(require_admin),
):
    cat = db.get(BlogCategory, cat_id)
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    payload = data.model_dump(exclude_unset=True)
    if payload.get("slug") or payload.get("name"):
        cat.slug = unique_slug(db, BlogCategory, payload.get("name") or cat.name, payload.get("slug") or cat.slug, cat.id)
    apply_update(cat, data)
    record_audit(db, user, "UPDATE", "blog_category", cat.id, {"name": cat.name}, _ip(request))
    db.commit()
    db.refresh(cat)
    return CategoryOut.model_validate(cat)


@router.delete("/blog-categories/{cat_id}", response_model=Message)
def delete_blog_category(
    cat_id: uuid.UUID, request: Request, db: Session = Depends(get_db), user: AdminUser = Depends(require_admin)
):
    cat = db.get(BlogCategory, cat_id)
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    in_use = db.execute(select(func.count()).select_from(BlogPost).where(BlogPost.category_id == cat_id)).scalar_one()
    if in_use:
        raise HTTPException(status_code=400, detail="Cannot delete a category that has posts")
    db.delete(cat)
    record_audit(db, user, "DELETE", "blog_category", cat_id, {"name": cat.name}, _ip(request))
    db.commit()
    return Message(message="Category deleted")


# ---------------- Blog Posts ----------------
@router.get("/blogs", response_model=Paginated[BlogPostListOut])
def admin_blogs(
    db: Session = Depends(get_db), page: int = Query(1, ge=1), page_size: int = Query(20, ge=1, le=100),
    search: str | None = None, status: str | None = None,
):
    stmt = select(BlogPost).where(BlogPost.deleted_at.is_(None))
    if search:
        like = f"%{search}%"
        stmt = stmt.where(or_(BlogPost.title.ilike(like), BlogPost.slug.ilike(like)))
    if status:
        stmt = stmt.where(BlogPost.status == status)
    stmt = stmt.order_by(BlogPost.created_at.desc())
    return paginate(db, stmt, page, page_size, BlogPostListOut)


@router.get("/blogs/{post_id}", response_model=BlogPostDetailOut)
def admin_blog_detail(post_id: uuid.UUID, db: Session = Depends(get_db)):
    post = db.get(BlogPost, post_id)
    if not post or post.deleted_at is not None:
        raise HTTPException(status_code=404, detail="Post not found")
    return BlogPostDetailOut.model_validate(post)


@router.post("/blogs", response_model=BlogPostDetailOut, status_code=201)
def create_blog(
    data: BlogPostCreate, request: Request, db: Session = Depends(get_db), user: AdminUser = Depends(require_admin)
):
    ensure_exists(db, BlogCategory, data.category_id, "Category")
    payload = data.model_dump(exclude={"slug"})
    post = BlogPost(**payload, author_id=user.id)
    if not post.author_name:
        post.author_name = user.full_name
    post.slug = unique_slug(db, BlogPost, data.title, data.slug)
    if post.status == "published" and not post.published_at:
        post.published_at = utcnow()
    db.add(post)
    record_audit(db, user, "CREATE", "blog_post", None, {"title": post.title}, _ip(request))
    db.commit()
    db.refresh(post)
    return BlogPostDetailOut.model_validate(post)


@router.put("/blogs/{post_id}", response_model=BlogPostDetailOut)
def update_blog(
    post_id: uuid.UUID, data: BlogPostUpdate, request: Request, db: Session = Depends(get_db),
    user: AdminUser = Depends(require_admin),
):
    post = db.get(BlogPost, post_id)
    if not post or post.deleted_at is not None:
        raise HTTPException(status_code=404, detail="Post not found")
    if data.category_id is not None:
        ensure_exists(db, BlogCategory, data.category_id, "Category")
    payload = data.model_dump(exclude_unset=True)
    if payload.get("slug") or payload.get("title"):
        post.slug = unique_slug(db, BlogPost, payload.get("title") or post.title, payload.get("slug") or post.slug, post.id)
    apply_update(post, data)
    if post.status == "published" and not post.published_at:
        post.published_at = utcnow()
    record_audit(db, user, "UPDATE", "blog_post", post.id, {"title": post.title}, _ip(request))
    db.commit()
    db.refresh(post)
    return BlogPostDetailOut.model_validate(post)


@router.delete("/blogs/{post_id}", response_model=Message)
def delete_blog(
    post_id: uuid.UUID, request: Request, db: Session = Depends(get_db), user: AdminUser = Depends(require_admin)
):
    post = db.get(BlogPost, post_id)
    if not post or post.deleted_at is not None:
        raise HTTPException(status_code=404, detail="Post not found")
    post.deleted_at = utcnow()
    post.status = "draft"
    record_audit(db, user, "DELETE", "blog_post", post.id, {"title": post.title}, _ip(request))
    db.commit()
    return Message(message="Post moved to trash")


# ---------------- Gallery Categories ----------------
@router.get("/gallery-categories", response_model=Paginated[CategoryOut])
def admin_gallery_categories(
    db: Session = Depends(get_db), page: int = Query(1, ge=1), page_size: int = Query(50, ge=1, le=100),
):
    stmt = select(GalleryCategory).order_by(GalleryCategory.display_order, GalleryCategory.name)
    return paginate(db, stmt, page, page_size, CategoryOut)


@router.post("/gallery-categories", response_model=CategoryOut, status_code=201)
def create_gallery_category(
    data: CategoryCreate, request: Request, db: Session = Depends(get_db), user: AdminUser = Depends(require_admin)
):
    cat = GalleryCategory(**data.model_dump(exclude={"slug", "image"}))
    cat.slug = unique_slug(db, GalleryCategory, data.name, data.slug)
    db.add(cat)
    record_audit(db, user, "CREATE", "gallery_category", None, {"name": data.name}, _ip(request))
    db.commit()
    db.refresh(cat)
    return CategoryOut.model_validate(cat)


@router.put("/gallery-categories/{cat_id}", response_model=CategoryOut)
def update_gallery_category(
    cat_id: uuid.UUID, data: CategoryUpdate, request: Request, db: Session = Depends(get_db),
    user: AdminUser = Depends(require_admin),
):
    cat = db.get(GalleryCategory, cat_id)
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    payload = data.model_dump(exclude_unset=True)
    if payload.get("slug") or payload.get("name"):
        cat.slug = unique_slug(db, GalleryCategory, payload.get("name") or cat.name, payload.get("slug") or cat.slug, cat.id)
    for key, value in payload.items():
        if key == "image":
            continue
        setattr(cat, key, value)
    record_audit(db, user, "UPDATE", "gallery_category", cat.id, {"name": cat.name}, _ip(request))
    db.commit()
    db.refresh(cat)
    return CategoryOut.model_validate(cat)


@router.delete("/gallery-categories/{cat_id}", response_model=Message)
def delete_gallery_category(
    cat_id: uuid.UUID, request: Request, db: Session = Depends(get_db), user: AdminUser = Depends(require_admin)
):
    cat = db.get(GalleryCategory, cat_id)
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    in_use = db.execute(select(func.count()).select_from(GalleryAlbum).where(GalleryAlbum.category_id == cat_id)).scalar_one()
    if in_use:
        raise HTTPException(status_code=400, detail="Cannot delete a category that has albums")
    db.delete(cat)
    record_audit(db, user, "DELETE", "gallery_category", cat_id, {"name": cat.name}, _ip(request))
    db.commit()
    return Message(message="Category deleted")


# ---------------- Gallery Albums ----------------
@router.get("/gallery-albums", response_model=Paginated[GalleryAlbumOut])
def admin_gallery_albums(
    db: Session = Depends(get_db), page: int = Query(1, ge=1), page_size: int = Query(20, ge=1, le=100),
    search: str | None = None,
):
    stmt = select(GalleryAlbum)
    if search:
        stmt = stmt.where(GalleryAlbum.title.ilike(f"%{search}%"))
    stmt = stmt.order_by(GalleryAlbum.display_order, GalleryAlbum.created_at.desc())
    return paginate(db, stmt, page, page_size, GalleryAlbumOut)


@router.get("/gallery-albums/{album_id}", response_model=GalleryAlbumOut)
def admin_gallery_album_detail(album_id: uuid.UUID, db: Session = Depends(get_db)):
    album = db.get(GalleryAlbum, album_id)
    if not album:
        raise HTTPException(status_code=404, detail="Album not found")
    return GalleryAlbumOut.model_validate(album)


@router.post("/gallery-albums", response_model=GalleryAlbumOut, status_code=201)
def create_gallery_album(
    data: GalleryAlbumCreate, request: Request, db: Session = Depends(get_db), user: AdminUser = Depends(require_admin)
):
    ensure_exists(db, GalleryCategory, data.category_id, "Category")
    album = GalleryAlbum(**data.model_dump(exclude={"slug"}))
    album.slug = unique_slug(db, GalleryAlbum, data.title, data.slug)
    db.add(album)
    record_audit(db, user, "CREATE", "gallery_album", None, {"title": data.title}, _ip(request))
    db.commit()
    db.refresh(album)
    return GalleryAlbumOut.model_validate(album)


@router.put("/gallery-albums/{album_id}", response_model=GalleryAlbumOut)
def update_gallery_album(
    album_id: uuid.UUID, data: GalleryAlbumUpdate, request: Request, db: Session = Depends(get_db),
    user: AdminUser = Depends(require_admin),
):
    album = db.get(GalleryAlbum, album_id)
    if not album:
        raise HTTPException(status_code=404, detail="Album not found")
    payload = data.model_dump(exclude_unset=True)
    if payload.get("slug") or payload.get("title"):
        album.slug = unique_slug(db, GalleryAlbum, payload.get("title") or album.title, payload.get("slug") or album.slug, album.id)
    apply_update(album, data)
    record_audit(db, user, "UPDATE", "gallery_album", album.id, {"title": album.title}, _ip(request))
    db.commit()
    db.refresh(album)
    return GalleryAlbumOut.model_validate(album)


@router.delete("/gallery-albums/{album_id}", response_model=Message)
def delete_gallery_album(
    album_id: uuid.UUID, request: Request, db: Session = Depends(get_db), user: AdminUser = Depends(require_admin)
):
    album = db.get(GalleryAlbum, album_id)
    if not album:
        raise HTTPException(status_code=404, detail="Album not found")
    db.delete(album)
    record_audit(db, user, "DELETE", "gallery_album", album_id, {"title": album.title}, _ip(request))
    db.commit()
    return Message(message="Album deleted")


# ---------------- Gallery Media ----------------
@router.get("/gallery-media", response_model=Paginated[GalleryMediaOut])
def admin_gallery_media(
    db: Session = Depends(get_db), page: int = Query(1, ge=1), page_size: int = Query(30, ge=1, le=100),
    album_id: uuid.UUID | None = None,
):
    stmt = select(GalleryMedia)
    if album_id:
        stmt = stmt.where(GalleryMedia.album_id == album_id)
    stmt = stmt.order_by(GalleryMedia.display_order, GalleryMedia.created_at.desc())
    return paginate(db, stmt, page, page_size, GalleryMediaOut)


@router.post("/gallery-media", response_model=GalleryMediaOut, status_code=201)
def create_gallery_media(
    data: GalleryMediaCreate, request: Request, db: Session = Depends(get_db), user: AdminUser = Depends(require_admin)
):
    ensure_exists(db, GalleryAlbum, data.album_id, "Album")
    media = GalleryMedia(**data.model_dump())
    db.add(media)
    record_audit(db, user, "CREATE", "gallery_media", None, {"title": data.title}, _ip(request))
    db.commit()
    db.refresh(media)
    return GalleryMediaOut.model_validate(media)


@router.put("/gallery-media/{media_id}", response_model=GalleryMediaOut)
def update_gallery_media(
    media_id: uuid.UUID, data: GalleryMediaUpdate, request: Request, db: Session = Depends(get_db),
    user: AdminUser = Depends(require_admin),
):
    media = db.get(GalleryMedia, media_id)
    if not media:
        raise HTTPException(status_code=404, detail="Media not found")
    apply_update(media, data)
    record_audit(db, user, "UPDATE", "gallery_media", media.id, {}, _ip(request))
    db.commit()
    db.refresh(media)
    return GalleryMediaOut.model_validate(media)


@router.delete("/gallery-media/{media_id}", response_model=Message)
def delete_gallery_media(
    media_id: uuid.UUID, request: Request, db: Session = Depends(get_db), user: AdminUser = Depends(require_admin)
):
    media = db.get(GalleryMedia, media_id)
    if not media:
        raise HTTPException(status_code=404, detail="Media not found")
    db.delete(media)
    record_audit(db, user, "DELETE", "gallery_media", media_id, {}, _ip(request))
    db.commit()
    return Message(message="Media deleted")

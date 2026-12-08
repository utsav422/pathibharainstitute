import uuid

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.content import (
    BlogCategory,
    BlogPost,
    Course,
    CourseCategory,
    Service,
    ServiceCategory,
)
from app.schemas.common import Paginated
from app.schemas.content import (
    BlogPostDetailOut,
    BlogPostListOut,
    CategoryOut,
    CourseDetailOut,
    CourseListOut,
    ServiceDetailOut,
    ServiceListOut,
)
from app.utils.pagination import paginate
from app.utils.time import utcnow

router = APIRouter(tags=["Public Catalog"])


@router.get("/course-categories", response_model=list[CategoryOut])
def list_course_categories(db: Session = Depends(get_db)):
    stmt = (
        select(CourseCategory)
        .where(CourseCategory.is_active.is_(True))
        .order_by(CourseCategory.display_order, CourseCategory.name)
    )
    return [CategoryOut.model_validate(c) for c in db.execute(stmt).scalars().all()]


@router.get("/courses", response_model=Paginated[CourseListOut])
def list_courses(
    db: Session = Depends(get_db),
    page: int = Query(1, ge=1),
    page_size: int = Query(12, ge=1, le=100),
    category: str | None = None,
    featured: bool | None = None,
    search: str | None = None,
    sort: str = "order",
):
    stmt = select(Course).where(Course.is_published.is_(True), Course.deleted_at.is_(None))
    if category:
        stmt = stmt.join(Course.category).where(CourseCategory.slug == category)
    if featured is not None:
        stmt = stmt.where(Course.is_featured.is_(featured))
    if search:
        like = f"%{search.strip()}%"
        stmt = stmt.where(or_(Course.title.ilike(like), Course.short_description.ilike(like)))
    if sort == "newest":
        stmt = stmt.order_by(Course.created_at.desc())
    elif sort == "title":
        stmt = stmt.order_by(Course.title)
    else:
        stmt = stmt.order_by(Course.display_order, Course.created_at.desc())
    return paginate(db, stmt, page, page_size, CourseListOut)


@router.get("/courses/{slug}", response_model=CourseDetailOut)
def get_course(slug: str, db: Session = Depends(get_db)):
    course = db.execute(
        select(Course).where(
            Course.slug == slug, Course.is_published.is_(True), Course.deleted_at.is_(None)
        )
    ).scalar_one_or_none()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    return CourseDetailOut.model_validate(course)


@router.get("/service-categories", response_model=list[CategoryOut])
def list_service_categories(db: Session = Depends(get_db)):
    stmt = (
        select(ServiceCategory)
        .where(ServiceCategory.is_active.is_(True))
        .order_by(ServiceCategory.display_order, ServiceCategory.name)
    )
    return [CategoryOut.model_validate(c) for c in db.execute(stmt).scalars().all()]


@router.get("/services", response_model=Paginated[ServiceListOut])
def list_services(
    db: Session = Depends(get_db),
    page: int = Query(1, ge=1),
    page_size: int = Query(12, ge=1, le=100),
    category: str | None = None,
    featured: bool | None = None,
    search: str | None = None,
):
    stmt = select(Service).where(Service.is_published.is_(True), Service.deleted_at.is_(None))
    if category:
        stmt = stmt.join(Service.category).where(ServiceCategory.slug == category)
    if featured is not None:
        stmt = stmt.where(Service.is_featured.is_(featured))
    if search:
        like = f"%{search.strip()}%"
        stmt = stmt.where(or_(Service.title.ilike(like), Service.short_description.ilike(like)))
    stmt = stmt.order_by(Service.display_order, Service.created_at.desc())
    return paginate(db, stmt, page, page_size, ServiceListOut)


@router.get("/services/{slug}", response_model=ServiceDetailOut)
def get_service(slug: str, db: Session = Depends(get_db)):
    service = db.execute(
        select(Service).where(
            Service.slug == slug, Service.is_published.is_(True), Service.deleted_at.is_(None)
        )
    ).scalar_one_or_none()
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")
    return ServiceDetailOut.model_validate(service)


def _public_blog_filter():
    now = utcnow()
    return (
        BlogPost.deleted_at.is_(None),
        or_(
            (BlogPost.status == "published") & (or_(BlogPost.published_at.is_(None), BlogPost.published_at <= now)),
            (BlogPost.status == "scheduled") & (BlogPost.scheduled_at.is_not(None)) & (BlogPost.scheduled_at <= now),
        ),
    )


@router.get("/blog-categories", response_model=list[CategoryOut])
def list_blog_categories(db: Session = Depends(get_db)):
    stmt = (
        select(BlogCategory)
        .where(BlogCategory.is_active.is_(True))
        .order_by(BlogCategory.display_order, BlogCategory.name)
    )
    return [CategoryOut.model_validate(c) for c in db.execute(stmt).scalars().all()]


@router.get("/blogs", response_model=Paginated[BlogPostListOut])
def list_blogs(
    db: Session = Depends(get_db),
    page: int = Query(1, ge=1),
    page_size: int = Query(9, ge=1, le=100),
    category: str | None = None,
    featured: bool | None = None,
    search: str | None = None,
):
    stmt = select(BlogPost).where(*_public_blog_filter())
    if category:
        stmt = stmt.join(BlogPost.category).where(BlogCategory.slug == category)
    if featured is not None:
        stmt = stmt.where(BlogPost.is_featured.is_(featured))
    if search:
        like = f"%{search.strip()}%"
        stmt = stmt.where(or_(BlogPost.title.ilike(like), BlogPost.excerpt.ilike(like)))
    stmt = stmt.order_by(BlogPost.is_featured.desc(), BlogPost.published_at.desc(), BlogPost.created_at.desc())
    return paginate(db, stmt, page, page_size, BlogPostListOut)


@router.get("/blogs/{slug}", response_model=BlogPostDetailOut)
def get_blog(slug: str, db: Session = Depends(get_db)):
    post = db.execute(
        select(BlogPost).where(BlogPost.slug == slug, *_public_blog_filter())
    ).scalar_one_or_none()
    if not post:
        raise HTTPException(status_code=404, detail="Blog post not found")
    return BlogPostDetailOut.model_validate(post)

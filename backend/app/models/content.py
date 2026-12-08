import uuid
from datetime import datetime

from sqlalchemy import JSON, Boolean, DateTime, ForeignKey, Integer, String, Text, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import SoftDeleteMixin, TimestampMixin, UUIDMixin


class CourseCategory(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "course_categories"

    name: Mapped[str] = mapped_column(String(255), nullable=False)
    slug: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    description: Mapped[str | None] = mapped_column(Text)
    image: Mapped[str | None] = mapped_column(String(512))
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    courses: Mapped[list["Course"]] = relationship(back_populates="category")


class Course(Base, UUIDMixin, TimestampMixin, SoftDeleteMixin):
    __tablename__ = "courses"

    title: Mapped[str] = mapped_column(String(255), nullable=False)
    slug: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    short_description: Mapped[str | None] = mapped_column(Text)
    full_description: Mapped[str | None] = mapped_column(Text)
    overview: Mapped[str | None] = mapped_column(Text)
    cover_image: Mapped[str | None] = mapped_column(String(512))
    category_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("course_categories.id"), nullable=True, index=True
    )
    duration: Mapped[str | None] = mapped_column(String(128))
    duration_unit: Mapped[str | None] = mapped_column(String(32))
    qualification_level: Mapped[str | None] = mapped_column(String(128))
    accreditation_name: Mapped[str | None] = mapped_column(String(255))
    accreditation_status: Mapped[str | None] = mapped_column(String(128))
    eligibility: Mapped[str | None] = mapped_column(Text)
    learning_objectives: Mapped[list | None] = mapped_column(JSON)
    skills: Mapped[list | None] = mapped_column(JSON)
    practical_components: Mapped[str | None] = mapped_column(Text)
    theory_components: Mapped[str | None] = mapped_column(Text)
    assessment_method: Mapped[str | None] = mapped_column(Text)
    certificate_information: Mapped[str | None] = mapped_column(Text)
    career_opportunities: Mapped[str | None] = mapped_column(Text)
    faqs: Mapped[list | None] = mapped_column(JSON)
    course_fee: Mapped[str | None] = mapped_column(String(128))
    training_mode: Mapped[str | None] = mapped_column(String(128))
    is_featured: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False, index=True)
    is_published: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False, index=True)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    seo_title: Mapped[str | None] = mapped_column(String(255))
    seo_description: Mapped[str | None] = mapped_column(String(512))

    category: Mapped[CourseCategory | None] = relationship(back_populates="courses", lazy="joined")
    modules: Mapped[list["CourseModule"]] = relationship(
        back_populates="course", cascade="all, delete-orphan", order_by="CourseModule.order_index"
    )


class CourseModule(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "course_modules"

    course_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("courses.id"), nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str | None] = mapped_column(Text)
    duration: Mapped[str | None] = mapped_column(String(128))
    order_index: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_practical: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    course: Mapped[Course] = relationship(back_populates="modules")


class ServiceCategory(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "service_categories"

    name: Mapped[str] = mapped_column(String(255), nullable=False)
    slug: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    description: Mapped[str | None] = mapped_column(Text)
    image: Mapped[str | None] = mapped_column(String(512))
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    services: Mapped[list["Service"]] = relationship(back_populates="category")


class Service(Base, UUIDMixin, TimestampMixin, SoftDeleteMixin):
    __tablename__ = "services"

    title: Mapped[str] = mapped_column(String(255), nullable=False)
    slug: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    short_description: Mapped[str | None] = mapped_column(Text)
    full_description: Mapped[str | None] = mapped_column(Text)
    overview: Mapped[str | None] = mapped_column(Text)
    cover_image: Mapped[str | None] = mapped_column(String(512))
    category_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("service_categories.id"), nullable=True, index=True
    )
    benefits: Mapped[list | None] = mapped_column(JSON)
    features: Mapped[list | None] = mapped_column(JSON)
    target_audience: Mapped[str | None] = mapped_column(Text)
    service_process: Mapped[list | None] = mapped_column(JSON)
    availability: Mapped[str | None] = mapped_column(String(255))
    is_featured: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False, index=True)
    is_published: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False, index=True)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    seo_title: Mapped[str | None] = mapped_column(String(255))
    seo_description: Mapped[str | None] = mapped_column(String(512))

    category: Mapped[ServiceCategory | None] = relationship(back_populates="services", lazy="joined")


class BlogCategory(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "blog_categories"

    name: Mapped[str] = mapped_column(String(255), nullable=False)
    slug: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    description: Mapped[str | None] = mapped_column(Text)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    posts: Mapped[list["BlogPost"]] = relationship(back_populates="category")


class BlogPost(Base, UUIDMixin, TimestampMixin, SoftDeleteMixin):
    __tablename__ = "blog_posts"

    title: Mapped[str] = mapped_column(String(255), nullable=False)
    slug: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    excerpt: Mapped[str | None] = mapped_column(Text)
    content: Mapped[str | None] = mapped_column(Text)
    cover_image: Mapped[str | None] = mapped_column(String(512))
    category_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("blog_categories.id"), nullable=True, index=True
    )
    author_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("admin_users.id"), nullable=True)
    author_name: Mapped[str | None] = mapped_column(String(255))
    status: Mapped[str] = mapped_column(String(32), default="draft", nullable=False, index=True)
    is_featured: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False, index=True)
    published_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), index=True)
    scheduled_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    reading_minutes: Mapped[int | None] = mapped_column(Integer)
    seo_title: Mapped[str | None] = mapped_column(String(255))
    seo_description: Mapped[str | None] = mapped_column(String(512))

    category: Mapped[BlogCategory | None] = relationship(back_populates="posts", lazy="joined")


class GalleryCategory(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "gallery_categories"

    name: Mapped[str] = mapped_column(String(255), nullable=False)
    slug: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    description: Mapped[str | None] = mapped_column(Text)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    albums: Mapped[list["GalleryAlbum"]] = relationship(back_populates="category")


class GalleryAlbum(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "gallery_albums"

    title: Mapped[str] = mapped_column(String(255), nullable=False)
    slug: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    description: Mapped[str | None] = mapped_column(Text)
    cover_image: Mapped[str | None] = mapped_column(String(512))
    category_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("gallery_categories.id"), nullable=True, index=True
    )
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_published: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False, index=True)

    category: Mapped[GalleryCategory | None] = relationship(back_populates="albums", lazy="joined")
    media: Mapped[list["GalleryMedia"]] = relationship(
        back_populates="album", cascade="all, delete-orphan", order_by="GalleryMedia.display_order"
    )


class GalleryMedia(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "gallery_media"

    album_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("gallery_albums.id"), nullable=True, index=True
    )
    title: Mapped[str | None] = mapped_column(String(255))
    caption: Mapped[str | None] = mapped_column(Text)
    description: Mapped[str | None] = mapped_column(Text)
    media_type: Mapped[str] = mapped_column(String(16), default="image", nullable=False)
    url: Mapped[str] = mapped_column(String(512), nullable=False)
    thumbnail_url: Mapped[str | None] = mapped_column(String(512))
    video_url: Mapped[str | None] = mapped_column(String(512))
    alt_text: Mapped[str | None] = mapped_column(String(255))
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_featured: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False, index=True)
    is_published: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False, index=True)

    album: Mapped[GalleryAlbum | None] = relationship(back_populates="media")

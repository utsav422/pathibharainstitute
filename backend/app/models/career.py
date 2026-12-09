import uuid
from datetime import datetime

from sqlalchemy import JSON, Boolean, DateTime, ForeignKey, Integer, String, Text, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.models.base import SoftDeleteMixin, TimestampMixin, UUIDMixin


class CareerOpening(Base, UUIDMixin, TimestampMixin, SoftDeleteMixin):
    __tablename__ = "career_openings"

    title: Mapped[str] = mapped_column(String(255), nullable=False)
    slug: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    department: Mapped[str | None] = mapped_column(String(128), index=True)
    location: Mapped[str | None] = mapped_column(String(255))
    employment_type: Mapped[str] = mapped_column(String(64), default="Full-time", nullable=False)
    experience_level: Mapped[str | None] = mapped_column(String(64))
    salary_range: Mapped[str | None] = mapped_column(String(128))
    vacancies: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    short_description: Mapped[str | None] = mapped_column(Text)
    description: Mapped[str | None] = mapped_column(Text)
    responsibilities: Mapped[list | None] = mapped_column(JSON)
    requirements: Mapped[list | None] = mapped_column(JSON)
    benefits: Mapped[list | None] = mapped_column(JSON)
    cover_image: Mapped[str | None] = mapped_column(String(512))
    application_deadline: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), index=True)
    is_featured: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False, index=True)
    is_published: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False, index=True)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    seo_title: Mapped[str | None] = mapped_column(String(255))
    seo_description: Mapped[str | None] = mapped_column(String(512))

    applications: Mapped[list["CareerApplication"]] = relationship(
        back_populates="career", cascade="all, delete-orphan"
    )


class CareerApplication(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "career_applications"

    career_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("career_openings.id"), nullable=True, index=True
    )
    career_title: Mapped[str | None] = mapped_column(String(255))
    full_name: Mapped[str] = mapped_column(String(255), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    phone: Mapped[str] = mapped_column(String(64), nullable=False)
    current_location: Mapped[str | None] = mapped_column(String(255))
    highest_qualification: Mapped[str | None] = mapped_column(String(255))
    years_experience: Mapped[str | None] = mapped_column(String(64))
    cover_letter: Mapped[str | None] = mapped_column(Text)
    resume_url: Mapped[str | None] = mapped_column(String(512))
    portfolio_url: Mapped[str | None] = mapped_column(String(512))
    status: Mapped[str] = mapped_column(String(32), default="new", nullable=False, index=True)
    source: Mapped[str | None] = mapped_column(String(64))
    admin_notes: Mapped[str | None] = mapped_column(Text)

    career: Mapped[CareerOpening | None] = relationship(back_populates="applications", lazy="joined")

import uuid
from datetime import datetime

from pydantic import BaseModel, EmailStr, Field

from app.schemas.common import ORMModel


class CareerOpeningBase(BaseModel):
    title: str = Field(min_length=2, max_length=255)
    slug: str | None = None
    department: str | None = Field(default=None, max_length=128)
    location: str | None = Field(default=None, max_length=255)
    employment_type: str = Field(default="Full-time", max_length=64)
    experience_level: str | None = Field(default=None, max_length=64)
    salary_range: str | None = Field(default=None, max_length=128)
    vacancies: int = Field(default=1, ge=1, le=999)
    short_description: str | None = None
    description: str | None = None
    responsibilities: list[str] | None = None
    requirements: list[str] | None = None
    benefits: list[str] | None = None
    cover_image: str | None = None
    application_deadline: datetime | None = None
    is_featured: bool = False
    is_published: bool = False
    display_order: int = 0
    seo_title: str | None = Field(default=None, max_length=255)
    seo_description: str | None = Field(default=None, max_length=512)


class CareerOpeningCreate(CareerOpeningBase):
    pass


class CareerOpeningUpdate(BaseModel):
    title: str | None = None
    slug: str | None = None
    department: str | None = None
    location: str | None = None
    employment_type: str | None = None
    experience_level: str | None = None
    salary_range: str | None = None
    vacancies: int | None = Field(default=None, ge=1, le=999)
    short_description: str | None = None
    description: str | None = None
    responsibilities: list[str] | None = None
    requirements: list[str] | None = None
    benefits: list[str] | None = None
    cover_image: str | None = None
    application_deadline: datetime | None = None
    is_featured: bool | None = None
    is_published: bool | None = None
    display_order: int | None = None
    seo_title: str | None = None
    seo_description: str | None = None


class CareerOpeningListOut(ORMModel):
    id: uuid.UUID
    title: str
    slug: str
    department: str | None = None
    location: str | None = None
    employment_type: str
    experience_level: str | None = None
    salary_range: str | None = None
    vacancies: int
    short_description: str | None = None
    cover_image: str | None = None
    application_deadline: datetime | None = None
    is_featured: bool
    is_published: bool
    display_order: int
    created_at: datetime
    updated_at: datetime


class CareerOpeningDetailOut(CareerOpeningListOut):
    description: str | None = None
    responsibilities: list | None = None
    requirements: list | None = None
    benefits: list | None = None
    seo_title: str | None = None
    seo_description: str | None = None
    applications_count: int = 0


class CareerApplicationCreate(BaseModel):
    career_id: uuid.UUID
    full_name: str = Field(min_length=2, max_length=255)
    email: EmailStr
    phone: str = Field(min_length=6, max_length=64)
    current_location: str | None = Field(default=None, max_length=255)
    highest_qualification: str | None = Field(default=None, max_length=255)
    years_experience: str | None = Field(default=None, max_length=64)
    cover_letter: str | None = Field(default=None, max_length=10000)
    portfolio_url: str | None = Field(default=None, max_length=512)
    source: str | None = None


class CareerApplicationUpdate(BaseModel):
    status: str | None = None
    admin_notes: str | None = None


class CareerApplicationOut(ORMModel):
    id: uuid.UUID
    career_id: uuid.UUID | None = None
    career_title: str | None = None
    full_name: str
    email: str
    phone: str
    current_location: str | None = None
    highest_qualification: str | None = None
    years_experience: str | None = None
    cover_letter: str | None = None
    resume_url: str | None = None
    portfolio_url: str | None = None
    status: str
    source: str | None = None
    admin_notes: str | None = None
    created_at: datetime
    updated_at: datetime


class CareerOptionsOut(BaseModel):
    departments: list[str] = []
    employment_types: list[str] = []

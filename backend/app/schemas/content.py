import uuid
from datetime import datetime

from pydantic import BaseModel, Field

from app.schemas.common import ORMModel


class CategoryBase(BaseModel):
    name: str = Field(min_length=2, max_length=255)
    slug: str | None = None
    description: str | None = None
    image: str | None = None
    display_order: int = 0
    is_active: bool = True


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(BaseModel):
    name: str | None = None
    slug: str | None = None
    description: str | None = None
    image: str | None = None
    display_order: int | None = None
    is_active: bool | None = None


class CategoryOut(ORMModel):
    id: uuid.UUID
    name: str
    slug: str
    description: str | None = None
    image: str | None = None
    display_order: int
    is_active: bool
    created_at: datetime
    updated_at: datetime


class CourseModuleIn(BaseModel):
    id: uuid.UUID | None = None
    title: str = Field(min_length=1, max_length=255)
    description: str | None = None
    duration: str | None = None
    order_index: int = 0
    is_practical: bool = False


class CourseModuleOut(ORMModel):
    id: uuid.UUID
    title: str
    description: str | None = None
    duration: str | None = None
    order_index: int
    is_practical: bool


class CourseBase(BaseModel):
    title: str = Field(min_length=2, max_length=255)
    slug: str | None = None
    short_description: str | None = None
    full_description: str | None = None
    overview: str | None = None
    cover_image: str | None = None
    category_id: uuid.UUID | None = None
    duration: str | None = None
    duration_unit: str | None = None
    qualification_level: str | None = None
    accreditation_name: str | None = None
    accreditation_status: str | None = None
    eligibility: str | None = None
    learning_objectives: list[str] | None = None
    skills: list[str] | None = None
    practical_components: str | None = None
    theory_components: str | None = None
    assessment_method: str | None = None
    certificate_information: str | None = None
    career_opportunities: str | None = None
    faqs: list[dict] | None = None
    course_fee: str | None = None
    training_mode: str | None = None
    is_featured: bool = False
    is_published: bool = False
    display_order: int = 0
    seo_title: str | None = None
    seo_description: str | None = None


class CourseCreate(CourseBase):
    modules: list[CourseModuleIn] = []


class CourseUpdate(BaseModel):
    title: str | None = None
    slug: str | None = None
    short_description: str | None = None
    full_description: str | None = None
    overview: str | None = None
    cover_image: str | None = None
    category_id: uuid.UUID | None = None
    duration: str | None = None
    duration_unit: str | None = None
    qualification_level: str | None = None
    accreditation_name: str | None = None
    accreditation_status: str | None = None
    eligibility: str | None = None
    learning_objectives: list[str] | None = None
    skills: list[str] | None = None
    practical_components: str | None = None
    theory_components: str | None = None
    assessment_method: str | None = None
    certificate_information: str | None = None
    career_opportunities: str | None = None
    faqs: list[dict] | None = None
    course_fee: str | None = None
    training_mode: str | None = None
    is_featured: bool | None = None
    is_published: bool | None = None
    display_order: int | None = None
    seo_title: str | None = None
    seo_description: str | None = None
    modules: list[CourseModuleIn] | None = None


class CourseListOut(ORMModel):
    id: uuid.UUID
    title: str
    slug: str
    short_description: str | None = None
    cover_image: str | None = None
    category: CategoryOut | None = None
    duration: str | None = None
    duration_unit: str | None = None
    qualification_level: str | None = None
    accreditation_name: str | None = None
    accreditation_status: str | None = None
    training_mode: str | None = None
    is_featured: bool
    is_published: bool
    display_order: int
    created_at: datetime
    updated_at: datetime


class CourseDetailOut(CourseListOut):
    full_description: str | None = None
    overview: str | None = None
    eligibility: str | None = None
    learning_objectives: list | None = None
    skills: list | None = None
    practical_components: str | None = None
    theory_components: str | None = None
    assessment_method: str | None = None
    certificate_information: str | None = None
    career_opportunities: str | None = None
    faqs: list | None = None
    course_fee: str | None = None
    seo_title: str | None = None
    seo_description: str | None = None
    modules: list[CourseModuleOut] = []


class ServiceBase(BaseModel):
    title: str = Field(min_length=2, max_length=255)
    slug: str | None = None
    short_description: str | None = None
    full_description: str | None = None
    overview: str | None = None
    cover_image: str | None = None
    category_id: uuid.UUID | None = None
    benefits: list[str] | None = None
    features: list[str] | None = None
    target_audience: str | None = None
    service_process: list[str] | None = None
    availability: str | None = None
    is_featured: bool = False
    is_published: bool = False
    display_order: int = 0
    seo_title: str | None = None
    seo_description: str | None = None


class ServiceCreate(ServiceBase):
    pass


class ServiceUpdate(BaseModel):
    title: str | None = None
    slug: str | None = None
    short_description: str | None = None
    full_description: str | None = None
    overview: str | None = None
    cover_image: str | None = None
    category_id: uuid.UUID | None = None
    benefits: list[str] | None = None
    features: list[str] | None = None
    target_audience: str | None = None
    service_process: list[str] | None = None
    availability: str | None = None
    is_featured: bool | None = None
    is_published: bool | None = None
    display_order: int | None = None
    seo_title: str | None = None
    seo_description: str | None = None


class ServiceListOut(ORMModel):
    id: uuid.UUID
    title: str
    slug: str
    short_description: str | None = None
    cover_image: str | None = None
    category: CategoryOut | None = None
    features: list | None = None
    availability: str | None = None
    is_featured: bool
    is_published: bool
    display_order: int
    created_at: datetime
    updated_at: datetime


class ServiceDetailOut(ServiceListOut):
    full_description: str | None = None
    overview: str | None = None
    benefits: list | None = None
    target_audience: str | None = None
    service_process: list | None = None
    seo_title: str | None = None
    seo_description: str | None = None


class BlogPostBase(BaseModel):
    title: str = Field(min_length=2, max_length=255)
    slug: str | None = None
    excerpt: str | None = None
    content: str | None = None
    cover_image: str | None = None
    category_id: uuid.UUID | None = None
    author_name: str | None = None
    status: str = "draft"
    is_featured: bool = False
    published_at: datetime | None = None
    scheduled_at: datetime | None = None
    seo_title: str | None = None
    seo_description: str | None = None


class BlogPostCreate(BlogPostBase):
    pass


class BlogPostUpdate(BaseModel):
    title: str | None = None
    slug: str | None = None
    excerpt: str | None = None
    content: str | None = None
    cover_image: str | None = None
    category_id: uuid.UUID | None = None
    author_name: str | None = None
    status: str | None = None
    is_featured: bool | None = None
    published_at: datetime | None = None
    scheduled_at: datetime | None = None
    seo_title: str | None = None
    seo_description: str | None = None


class BlogPostListOut(ORMModel):
    id: uuid.UUID
    title: str
    slug: str
    excerpt: str | None = None
    cover_image: str | None = None
    category: CategoryOut | None = None
    author_name: str | None = None
    status: str
    is_featured: bool
    published_at: datetime | None = None
    created_at: datetime
    updated_at: datetime


class BlogPostDetailOut(BlogPostListOut):
    content: str | None = None
    scheduled_at: datetime | None = None
    reading_minutes: int | None = None
    seo_title: str | None = None
    seo_description: str | None = None


class GalleryMediaBase(BaseModel):
    album_id: uuid.UUID | None = None
    title: str | None = None
    caption: str | None = None
    description: str | None = None
    media_type: str = "image"
    url: str
    thumbnail_url: str | None = None
    video_url: str | None = None
    alt_text: str | None = None
    display_order: int = 0
    is_featured: bool = False
    is_published: bool = True


class GalleryMediaCreate(GalleryMediaBase):
    pass


class GalleryMediaUpdate(BaseModel):
    album_id: uuid.UUID | None = None
    title: str | None = None
    caption: str | None = None
    description: str | None = None
    media_type: str | None = None
    url: str | None = None
    thumbnail_url: str | None = None
    video_url: str | None = None
    alt_text: str | None = None
    display_order: int | None = None
    is_featured: bool | None = None
    is_published: bool | None = None


class GalleryMediaOut(ORMModel):
    id: uuid.UUID
    album_id: uuid.UUID | None = None
    title: str | None = None
    caption: str | None = None
    description: str | None = None
    media_type: str
    url: str
    thumbnail_url: str | None = None
    video_url: str | None = None
    alt_text: str | None = None
    display_order: int
    is_featured: bool
    is_published: bool
    created_at: datetime


class GalleryAlbumBase(BaseModel):
    title: str = Field(min_length=2, max_length=255)
    slug: str | None = None
    description: str | None = None
    cover_image: str | None = None
    category_id: uuid.UUID | None = None
    display_order: int = 0
    is_published: bool = True


class GalleryAlbumCreate(GalleryAlbumBase):
    pass


class GalleryAlbumUpdate(BaseModel):
    title: str | None = None
    slug: str | None = None
    description: str | None = None
    cover_image: str | None = None
    category_id: uuid.UUID | None = None
    display_order: int | None = None
    is_published: bool | None = None


class GalleryAlbumOut(ORMModel):
    id: uuid.UUID
    title: str
    slug: str
    description: str | None = None
    cover_image: str | None = None
    category: CategoryOut | None = None
    display_order: int
    is_published: bool
    media: list[GalleryMediaOut] = []
    created_at: datetime

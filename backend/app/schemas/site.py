import uuid
from datetime import datetime

from pydantic import BaseModel, EmailStr, Field

from app.schemas.common import ORMModel


class NoticeBase(BaseModel):
    title: str = Field(min_length=2, max_length=255)
    slug: str | None = None
    short_description: str | None = None
    content: str | None = None
    image: str | None = None
    attachment: str | None = None
    category: str | None = None
    published_at: datetime | None = None
    expires_at: datetime | None = None
    priority: int = 0
    is_active: bool = True
    is_pinned: bool = False
    show_as_popup: bool = False
    popup_start_at: datetime | None = None
    popup_end_at: datetime | None = None


class NoticeCreate(NoticeBase):
    pass


class NoticeUpdate(BaseModel):
    title: str | None = None
    slug: str | None = None
    short_description: str | None = None
    content: str | None = None
    image: str | None = None
    attachment: str | None = None
    category: str | None = None
    published_at: datetime | None = None
    expires_at: datetime | None = None
    priority: int | None = None
    is_active: bool | None = None
    is_pinned: bool | None = None
    show_as_popup: bool | None = None
    popup_start_at: datetime | None = None
    popup_end_at: datetime | None = None


class NoticeOut(ORMModel):
    id: uuid.UUID
    title: str
    slug: str
    short_description: str | None = None
    content: str | None = None
    image: str | None = None
    attachment: str | None = None
    category: str | None = None
    published_at: datetime | None = None
    expires_at: datetime | None = None
    priority: int
    is_active: bool
    is_pinned: bool
    show_as_popup: bool
    popup_start_at: datetime | None = None
    popup_end_at: datetime | None = None
    created_at: datetime
    updated_at: datetime


class InquiryCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=255)
    phone: str = Field(min_length=6, max_length=64)
    email: EmailStr | None = None
    course_id: str | None = None
    service_id: str | None = None
    message: str | None = Field(default=None, max_length=4000)
    source: str | None = None


class InquiryAdminCreate(InquiryCreate):
    status: str = "new"
    admin_notes: str | None = None


class InquiryUpdate(BaseModel):
    status: str | None = None
    admin_notes: str | None = None


class InquiryOut(ORMModel):
    id: uuid.UUID
    full_name: str
    phone: str
    email: str | None = None
    course_id: str | None = None
    course_title: str | None = None
    service_id: str | None = None
    service_title: str | None = None
    message: str | None = None
    status: str
    source: str | None = None
    admin_notes: str | None = None
    created_at: datetime
    updated_at: datetime


class TestimonialBase(BaseModel):
    name: str = Field(min_length=2, max_length=255)
    role: str | None = None
    photo: str | None = None
    content: str = Field(min_length=4)
    rating: int = Field(default=5, ge=1, le=5)
    is_approved: bool = False
    is_featured: bool = False
    display_order: int = 0


class TestimonialCreate(TestimonialBase):
    pass


class TestimonialUpdate(BaseModel):
    name: str | None = None
    role: str | None = None
    photo: str | None = None
    content: str | None = None
    rating: int | None = Field(default=None, ge=1, le=5)
    is_approved: bool | None = None
    is_featured: bool | None = None
    display_order: int | None = None


class TestimonialOut(ORMModel):
    id: uuid.UUID
    name: str
    role: str | None = None
    photo: str | None = None
    content: str
    rating: int
    is_approved: bool
    is_featured: bool
    display_order: int
    created_at: datetime


class ContactInfoUpdate(BaseModel):
    address: str | None = None
    phone: str | None = None
    alt_phone: str | None = None
    telephone: str | None = None
    email: str | None = None
    website: str | None = None
    map_embed_url: str | None = None
    facebook_url: str | None = None
    instagram_url: str | None = None
    linkedin_url: str | None = None
    youtube_url: str | None = None
    tiktok_url: str | None = None
    office_hours: str | None = None


class ContactInfoOut(ContactInfoUpdate, ORMModel):
    id: uuid.UUID
    updated_at: datetime


class HomepageSectionBase(BaseModel):
    key: str = Field(min_length=1, max_length=128)
    title: str | None = None
    subtitle: str | None = None
    content: str | None = None
    image: str | None = None
    cta_label: str | None = None
    cta_url: str | None = None
    data: dict | None = None
    is_active: bool = True
    display_order: int = 0


class HomepageSectionCreate(HomepageSectionBase):
    pass


class HomepageSectionUpdate(BaseModel):
    title: str | None = None
    subtitle: str | None = None
    content: str | None = None
    image: str | None = None
    cta_label: str | None = None
    cta_url: str | None = None
    data: dict | None = None
    is_active: bool | None = None
    display_order: int | None = None


class HomepageSectionOut(HomepageSectionBase, ORMModel):
    id: uuid.UUID
    created_at: datetime
    updated_at: datetime


class MediaAssetOut(ORMModel):
    id: uuid.UUID
    filename: str
    original_name: str
    url: str
    thumbnail_url: str | None = None
    mime_type: str
    size: int
    width: int | None = None
    height: int | None = None
    alt_text: str | None = None
    uploaded_by: str | None = None
    created_at: datetime


class SiteSettingOut(ORMModel):
    id: uuid.UUID
    key: str
    value: str | None = None
    description: str | None = None
    updated_at: datetime


class SiteSettingUpdate(BaseModel):
    value: str | None = None
    description: str | None = None


class SiteSettingUpsert(BaseModel):
    key: str = Field(min_length=1, max_length=128)
    value: str | None = None
    description: str | None = None


class AuditLogOut(ORMModel):
    id: uuid.UUID
    user_id: uuid.UUID | None = None
    user_email: str | None = None
    action: str
    entity_type: str
    entity_id: str | None = None
    details: dict | None = None
    ip_address: str | None = None
    created_at: datetime

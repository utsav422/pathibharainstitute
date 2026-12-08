from typing import Generic, TypeVar

from pydantic import BaseModel, ConfigDict

T = TypeVar("T")


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class PageMeta(BaseModel):
    total: int
    page: int
    page_size: int
    pages: int


class Paginated(BaseModel, Generic[T]):
    items: list[T]
    meta: PageMeta


class Message(BaseModel):
    message: str


class SlugItem(BaseModel):
    id: str
    name: str
    slug: str

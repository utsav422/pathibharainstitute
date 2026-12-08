import re
import unicodedata

from sqlalchemy import select
from sqlalchemy.orm import Session


def slugify(value: str) -> str:
    value = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode("ascii")
    value = re.sub(r"[^\w\s-]", "", value).strip().lower()
    value = re.sub(r"[-\s]+", "-", value)
    return value or "item"


def unique_slug(db: Session, model, title: str, provided: str | None = None, exclude_id=None) -> str:
    base = slugify(provided or title)
    slug = base
    counter = 2
    while True:
        stmt = select(model).where(model.slug == slug)
        if exclude_id is not None:
            stmt = stmt.where(model.id != exclude_id)
        if db.execute(stmt).scalar_one_or_none() is None:
            return slug
        slug = f"{base}-{counter}"
        counter += 1

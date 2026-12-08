import math
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.schemas.common import PageMeta, Paginated


def paginate(db: Session, stmt, page: int = 1, page_size: int = 12, schema=None) -> Paginated:
    page = max(page, 1)
    page_size = min(max(page_size, 1), 100)
    count_stmt = select(func.count()).select_from(stmt.order_by(None).subquery())
    total = db.execute(count_stmt).scalar_one()
    items = db.execute(stmt.offset((page - 1) * page_size).limit(page_size)).scalars().all()
    meta = PageMeta(
        total=total,
        page=page,
        page_size=page_size,
        pages=math.ceil(total / page_size) if total else 0,
    )
    return Paginated(items=[schema.model_validate(i) if schema else i for i in items], meta=meta)

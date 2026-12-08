from fastapi import HTTPException
from sqlalchemy.orm import Session


def apply_update(obj, data) -> None:
    payload = data.model_dump(exclude_unset=True)
    for key, value in payload.items():
        if key in {"modules"}:
            continue
        setattr(obj, key, value)


def replace_modules(db: Session, course, modules_data) -> None:
    from app.models.content import CourseModule

    if modules_data is None:
        return
    course.modules.clear()
    db.flush()
    for idx, m in enumerate(modules_data):
        mdata = m.model_dump(exclude={"id"})
        mdata["order_index"] = mdata.get("order_index", idx)
        db.add(CourseModule(course_id=course.id, **mdata))


def ensure_exists(db: Session, model, ident, label: str):
    if ident is None:
        return None
    obj = db.get(model, ident)
    if not obj:
        raise HTTPException(status_code=400, detail=f"{label} not found")
    return obj

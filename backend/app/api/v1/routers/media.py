import io
import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, Request, UploadFile
from PIL import Image
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.deps import require_admin
from app.models.site import MediaAsset
from app.models.user import AdminUser
from app.schemas.common import Message, Paginated
from app.schemas.site import MediaAssetOut
from app.utils.audit import record_audit
from app.utils.pagination import paginate

router = APIRouter(prefix="/admin", tags=["Admin Media"], dependencies=[Depends(require_admin)])

UPLOAD_DIR = Path(settings.UPLOAD_DIR)
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

EXT_MAP = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
}


@router.get("/media", response_model=Paginated[MediaAssetOut])
def list_media(
    db: Session = Depends(get_db), page: int = Query(1, ge=1), page_size: int = Query(30, ge=1, le=100),
    search: str | None = None,
):
    stmt = select(MediaAsset)
    if search:
        like = f"%{search}%"
        stmt = stmt.where(or_(MediaAsset.original_name.ilike(like), MediaAsset.alt_text.ilike(like)))
    stmt = stmt.order_by(MediaAsset.created_at.desc())
    return paginate(db, stmt, page, page_size, MediaAssetOut)


@router.post("/media", response_model=MediaAssetOut, status_code=201)
async def upload_media(
    request: Request,
    file: UploadFile = File(...),
    alt_text: str | None = Form(None),
    db: Session = Depends(get_db),
    user: AdminUser = Depends(require_admin),
):
    content_type = (file.content_type or "").lower()
    if content_type not in settings.allowed_image_types:
        raise HTTPException(status_code=400, detail="Unsupported file type. Upload JPG, PNG, WEBP or GIF.")

    contents = await file.read()
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if len(contents) > max_bytes:
        raise HTTPException(status_code=400, detail=f"File exceeds {settings.MAX_UPLOAD_SIZE_MB}MB limit")
    if not contents:
        raise HTTPException(status_code=400, detail="Empty file")

    width = height = None
    try:
        with Image.open(io.BytesIO(contents)) as img:
            width, height = img.size
            img.verify()
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid or corrupted image file")

    ext = EXT_MAP[content_type]
    filename = f"{uuid.uuid4().hex}{ext}"
    dest = UPLOAD_DIR / filename
    dest.write_bytes(contents)

    url = f"{settings.PUBLIC_MEDIA_URL.rstrip('/')}/{filename}"
    asset = MediaAsset(
        filename=filename,
        original_name=file.filename or filename,
        url=url,
        mime_type=content_type,
        size=len(contents),
        width=width,
        height=height,
        alt_text=alt_text,
        uploaded_by=str(user.id),
    )
    db.add(asset)
    record_audit(db, user, "CREATE", "media_asset", None, {"filename": filename}, request.client.host if request.client else None)
    db.commit()
    db.refresh(asset)
    return MediaAssetOut.model_validate(asset)


@router.delete("/media/{media_id}", response_model=Message)
def delete_media(
    media_id: uuid.UUID, request: Request, db: Session = Depends(get_db), user: AdminUser = Depends(require_admin)
):
    asset = db.get(MediaAsset, media_id)
    if not asset:
        raise HTTPException(status_code=404, detail="Media not found")
    target = UPLOAD_DIR / asset.filename
    if target.exists() and target.is_file():
        target.unlink()
    db.delete(asset)
    record_audit(db, user, "DELETE", "media_asset", media_id, {"filename": asset.filename}, request.client.host if request.client else None)
    db.commit()
    return Message(message="Media deleted")

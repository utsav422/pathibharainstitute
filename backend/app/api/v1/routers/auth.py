import uuid
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.deps import get_client_ip, get_current_user
from app.core.limiter import limiter
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    verify_password,
)
from app.models.user import AdminUser, RefreshToken
from app.schemas.auth import LoginRequest, TokenResponse, UserOut
from app.schemas.common import Message
from app.utils.audit import record_audit

router = APIRouter(prefix="/auth", tags=["Authentication"])


def _set_auth_cookies(response: Response, access: str, refresh: str) -> None:
    secure = settings.ENVIRONMENT == "production"
    response.set_cookie(
        "access_token",
        access,
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        httponly=True,
        secure=secure,
        samesite="lax",
        path="/",
    )
    response.set_cookie(
        "refresh_token",
        refresh,
        max_age=settings.REFRESH_TOKEN_EXPIRE_DAYS * 86400,
        httponly=True,
        secure=secure,
        samesite="lax",
        path="/api/v1/auth",
    )


def _clear_auth_cookies(response: Response) -> None:
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("refresh_token", path="/api/v1/auth")


def _issue_tokens(db: Session, user: AdminUser, request: Request | None = None) -> tuple[str, str]:
    access = create_access_token(str(user.id), {"role": user.role.name if user.role else "ADMIN"})
    refresh = create_refresh_token(str(user.id))
    payload = decode_token(refresh) or {}
    token_row = RefreshToken(
        jti=payload.get("jti", ""),
        user_id=user.id,
        expires_at=datetime.now(timezone.utc) + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
        user_agent=request.headers.get("user-agent")[:500] if request else None,
        ip_address=get_client_ip(request) if request else None,
    )
    db.add(token_row)
    db.commit()
    return access, refresh


@router.post("/login", response_model=TokenResponse)
@limiter.limit(settings.LOGIN_RATE_LIMIT)
def login(request: Request, data: LoginRequest, response: Response, db: Session = Depends(get_db)):
    user = db.execute(
        select(AdminUser).where(AdminUser.email == data.email.lower(), AdminUser.deleted_at.is_(None))
    ).scalar_one_or_none()
    if not user or not user.is_active or not verify_password(data.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")

    user.last_login_at = datetime.now(timezone.utc)
    access, refresh = _issue_tokens(db, user, request)
    record_audit(db, user, "LOGIN", "auth", str(user.id), ip_address=get_client_ip(request))
    db.commit()
    db.refresh(user)

    _set_auth_cookies(response, access, refresh)
    return TokenResponse(
        access_token=access,
        expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        user=UserOut.model_validate(user),
    )


@router.post("/refresh", response_model=TokenResponse)
def refresh_token(request: Request, response: Response, db: Session = Depends(get_db)):
    token = request.cookies.get("refresh_token")
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="No refresh token")
    payload = decode_token(token)
    if not payload or payload.get("type") != "refresh":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")

    row = db.execute(
        select(RefreshToken).where(RefreshToken.jti == payload.get("jti"), RefreshToken.revoked.is_(False))
    ).scalar_one_or_none()
    if not row:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh token revoked")

    try:
        user_uuid = uuid.UUID(str(payload.get("sub")))
    except (ValueError, TypeError):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")
    user = db.get(AdminUser, user_uuid)
    if not user or not user.is_active or user.deleted_at is not None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User unavailable")

    row.revoked = True
    db.commit()
    access, new_refresh = _issue_tokens(db, user, request)
    _set_auth_cookies(response, access, new_refresh)
    return TokenResponse(
        access_token=access,
        expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        user=UserOut.model_validate(user),
    )


@router.post("/logout", response_model=Message)
def logout(request: Request, response: Response, db: Session = Depends(get_db)):
    token = request.cookies.get("refresh_token")
    if token:
        payload = decode_token(token)
        if payload:
            row = db.execute(select(RefreshToken).where(RefreshToken.jti == payload.get("jti"))).scalar_one_or_none()
            if row:
                row.revoked = True
                db.commit()
    _clear_auth_cookies(response)
    return Message(message="Logged out")


@router.get("/me", response_model=UserOut)
def me(user: AdminUser = Depends(get_current_user)):
    return UserOut.model_validate(user)

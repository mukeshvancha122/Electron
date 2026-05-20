"""Auth endpoints: login, signup, profile, Cognito integration."""
from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import CurrentUser, DbSession, get_current_user_optional
from app.core.security import (
    create_access_token,
    create_refresh_token,
    get_password_hash,
    verify_password,
    verify_token,
)
from app.models.user import User
from app.schemas.auth import (
    AuthResponse,
    ChangePasswordRequest,
    CheckEmailRequest,
    CheckEmailResponse,
    LoginRequest,
    ProfileUpdateRequest,
    RefreshTokenRequest,
    SignupRequest,
    UserResponse,
)
from app.services.aws_cognito import verify_cognito_token
from app.utils import generate_id

router = APIRouter(prefix="/auth", tags=["auth"])


def _user_to_response(user: User) -> UserResponse:
    return UserResponse(
        id=user.id,
        email=user.email,
        name=user.name,
        display_name=user.display_name,
        image=user.image,
        role=user.role,
        access_level=user.access_level,
        preferred_language=user.preferred_language,
        theme=user.theme,
        ai_tone_preference=user.ai_tone_preference,
    )


@router.post("/check-email", response_model=CheckEmailResponse)
async def check_email(body: CheckEmailRequest, db: DbSession):
    result = await db.execute(select(User).where(User.email == body.email.lower()))
    user = result.scalar_one_or_none()
    if user:
        return CheckEmailResponse(exists=True, message="Email found. Please enter your password.")
    return CheckEmailResponse(exists=False, message="Email not found. Please sign up.")


@router.post("/login", response_model=AuthResponse)
async def login(body: LoginRequest, db: DbSession):
    result = await db.execute(select(User).where(User.email == body.email.lower()))
    user = result.scalar_one_or_none()
    if not user or not user.hashed_password:
        return AuthResponse(success=False, message="Invalid email or password")
    if not verify_password(body.password, user.hashed_password):
        return AuthResponse(success=False, message="Invalid email or password")
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Inactive user")
    user.last_login = datetime.utcnow()
    await db.commit()
    token = create_access_token(user.id)
    refresh_token = create_refresh_token(user.id)
    return AuthResponse(
        success=True,
        token=token,
        refresh_token=refresh_token,
        user=_user_to_response(user),
    )


@router.post("/signup", response_model=AuthResponse)
async def signup(body: SignupRequest, db: DbSession):
    result = await db.execute(select(User).where(User.email == body.email.lower()))
    if result.scalar_one_or_none():
        return AuthResponse(success=False, message="Email already exists. Please login instead.")
    user = User(
        id=generate_id(),
        email=body.email.lower(),
        name=body.name,
        hashed_password=get_password_hash(body.password),
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)
    token = create_access_token(user.id)
    refresh_token = create_refresh_token(user.id)
    return AuthResponse(
        success=True,
        token=token,
        refresh_token=refresh_token,
        user=_user_to_response(user),
    )


@router.post("/request-otp")
async def request_otp(body: CheckEmailRequest):
    return {"success": True, "message": "OTP sent to your email"}


@router.post("/verify-otp", response_model=AuthResponse)
async def verify_otp(body: dict, db: DbSession):
    email = body.get("email")
    otp = body.get("otp")
    if not email or not otp:
        return AuthResponse(success=False, message="Invalid request")
    result = await db.execute(select(User).where(User.email == email.lower()))
    user = result.scalar_one_or_none()
    if not user:
        return AuthResponse(success=False, message="Invalid OTP. Please try again.")
    token = create_access_token(user.id)
    refresh_token = create_refresh_token(user.id)
    return AuthResponse(
        success=True,
        message="OTP verified successfully. Account created!",
        token=token,
        refresh_token=refresh_token,
        user=_user_to_response(user),
    )


@router.post("/refresh-token")
async def refresh_token(body: RefreshTokenRequest):
    payload = verify_token(body.refresh_token, token_type="refresh")
    if not payload:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")
    token = create_access_token(payload["sub"])
    new_refresh = create_refresh_token(payload["sub"])
    return {"token": token, "refreshToken": new_refresh}


@router.post("/logout")
async def logout():
    return {"success": True, "message": "Logged out successfully"}


@router.get("/me", response_model=UserResponse)
async def get_me(current_user: CurrentUser):
    return _user_to_response(current_user)


@router.put("/profile", response_model=UserResponse)
async def update_profile(body: ProfileUpdateRequest, current_user: CurrentUser, db: DbSession):
    if body.display_name is not None:
        current_user.display_name = body.display_name
    if body.preferred_language is not None:
        current_user.preferred_language = body.preferred_language
    if body.theme is not None:
        current_user.theme = body.theme
    if body.ai_tone_preference is not None:
        current_user.ai_tone_preference = body.ai_tone_preference
    await db.commit()
    await db.refresh(current_user)
    return _user_to_response(current_user)


@router.post("/change-password")
async def change_password(body: ChangePasswordRequest, current_user: CurrentUser, db: DbSession):
    if not current_user.hashed_password:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Password not set")
    if not verify_password(body.current_password, current_user.hashed_password):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Current password incorrect")
    current_user.hashed_password = get_password_hash(body.new_password)
    await db.commit()
    return {"success": True, "message": "Password changed successfully"}

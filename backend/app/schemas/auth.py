from typing import Optional

from pydantic import BaseModel, EmailStr


class CheckEmailRequest(BaseModel):
    email: EmailStr


class CheckEmailResponse(BaseModel):
    exists: bool
    message: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class SignupRequest(BaseModel):
    email: EmailStr
    password: str
    name: str


class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    display_name: Optional[str] = None
    image: Optional[str] = None
    role: str
    access_level: str
    preferred_language: Optional[str] = None
    theme: Optional[str] = None
    ai_tone_preference: Optional[str] = None

    class Config:
        from_attributes = True


class AuthResponse(BaseModel):
    success: bool
    token: Optional[str] = None
    refresh_token: Optional[str] = None
    user: Optional[UserResponse] = None
    message: Optional[str] = None


class RefreshTokenRequest(BaseModel):
    refresh_token: str


class OTPRequest(BaseModel):
    email: EmailStr


class VerifyOTPRequest(BaseModel):
    email: EmailStr
    otp: str


class ProfileUpdateRequest(BaseModel):
    display_name: Optional[str] = None
    preferred_language: Optional[str] = None
    theme: Optional[str] = None
    ai_tone_preference: Optional[str] = None


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str

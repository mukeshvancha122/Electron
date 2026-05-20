from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, EmailStr


class ClientBase(BaseModel):
    name: str
    description: Optional[str] = None
    bio: Optional[str] = None
    industry: Optional[str] = None
    status: str = "Active"
    email: Optional[EmailStr] = None
    location: Optional[str] = None
    tags: Optional[List[str]] = None
    tone_style: Optional[List[str]] = None
    social_media: Optional[Dict[str, str]] = None


class ClientCreate(ClientBase):
    pass


class ClientUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    bio: Optional[str] = None
    industry: Optional[str] = None
    status: Optional[str] = None
    email: Optional[EmailStr] = None
    location: Optional[str] = None
    tags: Optional[List[str]] = None
    tone_style: Optional[List[str]] = None
    achievements: Optional[List[str]] = None
    press_mentions: Optional[List[str]] = None
    social_media: Optional[Dict[str, str]] = None


class ClientResponse(BaseModel):
    id: str
    client_id: str
    name: str
    image: Optional[str] = None
    tags: Optional[List[str]] = None
    description: Optional[str] = None
    bio: Optional[str] = None
    industry: Optional[str] = None
    status: str
    total_pitches: int
    tone_style: Optional[List[str]] = None
    availability: Optional[str] = None
    achievements: Optional[List[str]] = None
    press_mentions: Optional[List[str]] = None
    email: Optional[str] = None
    location: Optional[str] = None
    social_media: Optional[Dict] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ClientListResponse(BaseModel):
    clients: List[ClientResponse]
    pagination: Dict[str, Any]

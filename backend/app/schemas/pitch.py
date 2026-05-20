from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel


class PitchBase(BaseModel):
    title: str
    client_id: str
    description: Optional[str] = None
    content: Optional[str] = None
    tags: Optional[List[str]] = None
    target_audience: Optional[str] = None
    channels: Optional[List[str]] = None


class PitchCreate(PitchBase):
    pass


class PitchUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    content: Optional[str] = None
    status: Optional[str] = None
    tags: Optional[List[str]] = None
    target_audience: Optional[str] = None
    channels: Optional[List[str]] = None


class PitchResponse(BaseModel):
    id: str
    title: str
    client_id: str
    conversion_status: Optional[str] = None
    last_modified: Optional[datetime] = None
    status: str
    tags: Optional[List[str]] = None
    version: int
    created_date: Optional[datetime] = None
    client_name: Optional[str] = None
    description: Optional[str] = None
    content: Optional[str] = None
    metrics: Optional[Dict] = None
    target_audience: Optional[str] = None
    channels: Optional[List[str]] = None

    class Config:
        from_attributes = True


class PitchListResponse(BaseModel):
    pitches: List[PitchResponse]
    pagination: Dict[str, Any]
    filters: Optional[Dict[str, Any]] = None


class PitchDraftResponse(BaseModel):
    id: str
    client_id: str
    content: Optional[str] = None
    format: str
    status: str
    created_at: datetime
    metadata: Optional[Dict] = None

    class Config:
        from_attributes = True


class RunModelRequest(BaseModel):
    media_text: str
    client_id: str
    tone: Optional[str] = "professional"
    format: Optional[str] = "text"


class MediaOpportunityCreate(BaseModel):
    text: str
    source: Optional[str] = None
    deadline: Optional[datetime] = None


class MediaOpportunityResponse(BaseModel):
    id: str
    text: str
    attached_file: Optional[str] = None
    source: Optional[str] = None
    deadline: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True


class AIChatRequest(BaseModel):
    message: str
    context: Optional[str] = None
    client_id: Optional[str] = None
    conversation_id: Optional[str] = None


class AIChatResponse(BaseModel):
    success: bool
    response: str
    conversation_id: Optional[str] = None
    suggestions: Optional[List[str]] = None

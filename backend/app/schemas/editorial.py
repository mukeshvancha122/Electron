from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel


class AuthorSchema(BaseModel):
    name: str
    image: Optional[str] = None
    role: str


class SubmissionBase(BaseModel):
    pitch_id: str
    title: str
    description: Optional[str] = None
    overview: Optional[str] = None
    priority: str = "high"


class SubmissionCreate(SubmissionBase):
    pass


class SubmissionResponse(BaseModel):
    id: str
    title: str
    author: Optional[AuthorSchema] = None
    description: Optional[str] = None
    submitted_date: datetime
    overview: Optional[str] = None
    status: str
    priority: str
    client_id: Optional[str] = None
    pitch_id: str
    content: Optional[str] = None
    reviews: Optional[List[Dict]] = None

    class Config:
        from_attributes = True


class SubmissionListResponse(BaseModel):
    submissions: List[SubmissionResponse]
    stats: Optional[Dict[str, Any]] = None
    pagination: Dict[str, Any]


class ReviewSubmitRequest(BaseModel):
    action: str  # approve, reject, request-changes
    comments: Optional[str] = None


class AssignReviewerRequest(BaseModel):
    reviewer_id: str

from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel


class OpportunityBase(BaseModel):
    title: str
    description: Optional[str] = None
    type: Optional[str] = None
    source: Optional[str] = None
    deadline: Optional[datetime] = None
    priority: str = "medium"
    client_ids: Optional[List[str]] = None


class OpportunityCreate(OpportunityBase):
    pass


class OpportunityResponse(BaseModel):
    id: str
    title: str
    description: Optional[str] = None
    client_name: Optional[str] = None
    client_id: Optional[str] = None
    status: str
    type: Optional[str] = None
    source: Optional[str] = None
    deadline: Optional[datetime] = None
    priority: str
    match_score: Optional[float] = None
    created_at: datetime
    updated_at: datetime
    ai_suggestions: Optional[List[Dict]] = None

    class Config:
        from_attributes = True


class OpportunityListResponse(BaseModel):
    opportunities: List[OpportunityResponse]
    pagination: Dict[str, Any]
    status_counts: Optional[Dict[str, int]] = None
    type_counts: Optional[Dict[str, int]] = None


class OpportunityStatusUpdate(BaseModel):
    status: str
    notes: Optional[str] = None


class OpportunityActivityCreate(BaseModel):
    action: str
    notes: Optional[str] = None

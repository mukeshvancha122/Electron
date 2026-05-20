from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel


class NotificationResponse(BaseModel):
    id: str
    type: str
    title: str
    message: Optional[str] = None
    timestamp: datetime
    read: bool
    action_url: Optional[str] = None
    action_label: Optional[str] = None
    related_entity: Optional[Dict] = None

    class Config:
        from_attributes = True


class NotificationListResponse(BaseModel):
    notifications: List[NotificationResponse]
    pagination: Dict[str, Any]
    unread_count: int


class NotificationSettingsResponse(BaseModel):
    email: Dict[str, bool]
    push: Dict[str, bool]
    in_app: Dict[str, bool]

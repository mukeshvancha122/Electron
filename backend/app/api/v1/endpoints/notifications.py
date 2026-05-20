"""Notifications."""
from math import ceil
from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import CurrentUser, DbSession
from app.models.notification import Notification
from app.schemas.notification import NotificationListResponse, NotificationResponse

router = APIRouter(prefix="/notifications", tags=["notifications"])


@router.get("", response_model=NotificationListResponse)
async def list_notifications(
    db: DbSession,
    current_user: CurrentUser,
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    unread_only: bool = False,
    type: Optional[str] = None,
):
    q = select(Notification).where(Notification.user_id == current_user.id)
    if unread_only:
        q = q.where(Notification.read == False)
    if type:
        q = q.where(Notification.type == type)
    count_q = select(func.count()).select_from(Notification).where(Notification.user_id == current_user.id)
    if unread_only:
        count_q = count_q.where(Notification.read == False)
    total = (await db.execute(count_q)).scalar() or 0
    unread_count = (await db.execute(select(func.count()).select_from(Notification).where(Notification.user_id == current_user.id).where(Notification.read == False))).scalar() or 0
    q = q.order_by(Notification.created_at.desc()).offset((page - 1) * limit).limit(limit)
    result = await db.execute(q)
    items = result.scalars().all()
    return NotificationListResponse(
        notifications=[
            NotificationResponse(
                id=n.id,
                type=n.type,
                title=n.title,
                message=n.message,
                timestamp=n.created_at,
                read=n.read,
                action_url=n.action_url,
                action_label=n.action_label,
                related_entity=n.related_entity,
            )
            for n in items
        ],
        pagination={"page": page, "limit": limit, "total": total, "totalPages": ceil(total / limit) or 1},
        unread_count=unread_count,
    )


@router.put("/{notif_id}/read")
async def mark_read(notif_id: str, db: DbSession, current_user: CurrentUser):
    result = await db.execute(select(Notification).where(Notification.id == notif_id).where(Notification.user_id == current_user.id))
    n = result.scalar_one_or_none()
    if not n:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Notification not found")
    n.read = True
    await db.commit()
    return {"success": True, "notification": {"id": n.id, "read": True}}


@router.put("/read-all")
async def mark_all_read(db: DbSession, current_user: CurrentUser):
    result = await db.execute(select(Notification).where(Notification.user_id == current_user.id))
    for n in result.scalars().all():
        n.read = True
    await db.commit()
    return {"success": True, "message": "All notifications marked as read"}


@router.delete("/{notif_id}")
async def delete_notification(notif_id: str, db: DbSession, current_user: CurrentUser):
    from fastapi import HTTPException
    result = await db.execute(select(Notification).where(Notification.id == notif_id).where(Notification.user_id == current_user.id))
    n = result.scalar_one_or_none()
    if not n:
        raise HTTPException(status_code=404, detail="Notification not found")
    await db.delete(n)
    await db.commit()
    return {"success": True, "message": "Notification deleted"}


@router.get("/settings")
async def get_notification_settings(current_user: CurrentUser):
    return {
        "email": {"pitchGenerated": True, "opportunityMatched": True, "reviewAssigned": False},
        "push": {"pitchGenerated": True, "opportunityMatched": True, "reviewAssigned": True},
        "inApp": {"pitchGenerated": True, "opportunityMatched": True, "reviewAssigned": True},
    }


@router.put("/settings")
async def update_notification_settings(body: dict, current_user: CurrentUser):
    return {"success": True, "settings": body}

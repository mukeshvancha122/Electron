"""Multi-client workspace."""
from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import CurrentUser, DbSession
from app.models.client import Client
from app.models.pitch import Pitch

router = APIRouter(prefix="/workspace", tags=["multi-client-workspace"])


@router.get("/clients")
async def get_workspace_clients(db: DbSession, current_user: CurrentUser):
    result = await db.execute(
        select(Client)
        .order_by(Client.name)
    )
    clients = result.scalars().all()
    out = []
    for c in clients:
        pitch_count = (await db.execute(select(func.count()).select_from(Pitch).where(Pitch.client_id == c.id))).scalar() or 0
        out.append({
            "id": c.id,
            "name": c.name,
            "description": c.description,
            "pitchCount": pitch_count,
            "lastActivity": c.updated_at.isoformat() if c.updated_at else None,
            "image": c.image,
        })
    return {"clients": out}


@router.post("/switch")
async def switch_workspace(body: dict, current_user: CurrentUser):
    client_id = body.get("clientId")
    return {"success": True, "workspace": {"clientId": client_id, "context": "single-client"}}

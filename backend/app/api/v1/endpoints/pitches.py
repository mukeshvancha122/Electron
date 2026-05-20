"""Pitch history CRUD: list, get, create, update, delete, clone, compare."""
from math import ceil
from typing import Any, List

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import CurrentUser, DbSession
from app.models.client import Client
from app.models.pitch import Pitch
from app.schemas.pitch import PitchCreate, PitchListResponse, PitchResponse, PitchUpdate
from app.utils import generate_id

router = APIRouter(prefix="/pitches", tags=["pitch-history"])


def _pitch_response(p: Pitch, client_name: str | None = None) -> PitchResponse:
    return PitchResponse(
        id=p.id,
        title=p.title,
        client_id=p.client_id,
        conversion_status=p.conversion_status,
        last_modified=p.updated_at,
        status=p.status,
        tags=p.tags or [],
        version=p.version,
        created_date=p.created_at,
        client_name=client_name,
        description=p.description,
        content=p.content,
        metrics=p.metrics,
        target_audience=p.target_audience,
        channels=p.channels or [],
    )


@router.get("", response_model=PitchListResponse)
async def list_pitches(
    db: DbSession,
    current_user: CurrentUser,
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    search: str | None = None,
    status: str | None = None,
    tags: str | None = None,
    client_id: str | None = None,
    sort_by: str = "created_at",
    sort_order: str = "desc",
):
    q = select(Pitch)
    count_q = select(func.count()).select_from(Pitch)
    if search:
        s = f"%{search}%"
        q = q.where((Pitch.title.ilike(s)) | (Pitch.description.ilike(s)))
        count_q = count_q.where((Pitch.title.ilike(s)) | (Pitch.description.ilike(s)))
    if status:
        q = q.where(Pitch.status == status)
        count_q = count_q.where(Pitch.status == status)
    if client_id:
        q = q.where(Pitch.client_id == client_id)
        count_q = count_q.where(Pitch.client_id == client_id)
    if tags:
        tag_list = [t.strip() for t in tags.split(",") if t.strip()]
        for t in tag_list:
            q = q.where(Pitch.tags.contains([t]))
            count_q = count_q.where(Pitch.tags.contains([t]))
    total = (await db.execute(count_q)).scalar() or 0
    order_col = getattr(Pitch, sort_by, Pitch.created_at)
    q = q.order_by(order_col.desc() if sort_order == "desc" else order_col.asc())
    q = q.offset((page - 1) * limit).limit(limit)
    result = await db.execute(q)
    pitches = result.scalars().all()
    client_ids = list({p.client_id for p in pitches})
    clients_result = await db.execute(select(Client.id, Client.name).where(Client.id.in_(client_ids)))
    client_names = {r[0]: r[1] for r in clients_result.all()}
    items = [_pitch_response(p, client_names.get(p.client_id)) for p in pitches]
    return PitchListResponse(
        pitches=items,
        pagination={"page": page, "limit": limit, "total": total, "totalPages": ceil(total / limit) if limit else 0},
        filters={"tags": [], "statuses": ["won", "lost", "pending", "completed"]},
    )


@router.get("/{pitch_id}", response_model=PitchResponse)
async def get_pitch(pitch_id: str, db: DbSession, current_user: CurrentUser):
    result = await db.execute(select(Pitch).where(Pitch.id == pitch_id))
    pitch = result.scalar_one_or_none()
    if not pitch:
        raise HTTPException(status_code=404, detail="Pitch not found")
    client_result = await db.execute(select(Client.name).where(Client.id == pitch.client_id))
    client_name = client_result.scalar_one_or_none()
    return _pitch_response(pitch, client_name[0] if client_name else None)


@router.post("", response_model=PitchResponse, status_code=201)
async def create_pitch(body: PitchCreate, db: DbSession, current_user: CurrentUser):
    pitch = Pitch(
        id=generate_id(),
        title=body.title,
        client_id=body.client_id,
        description=body.description,
        content=body.content,
        tags=body.tags,
        target_audience=body.target_audience,
        channels=body.channels,
    )
    db.add(pitch)
    await db.commit()
    await db.refresh(pitch)
    client_result = await db.execute(select(Client.name).where(Client.id == pitch.client_id))
    cn = client_result.scalar_one_or_none()
    return _pitch_response(pitch, cn[0] if cn else None)


@router.put("/{pitch_id}", response_model=PitchResponse)
async def update_pitch(pitch_id: str, body: PitchUpdate, db: DbSession, current_user: CurrentUser):
    result = await db.execute(select(Pitch).where(Pitch.id == pitch_id))
    pitch = result.scalar_one_or_none()
    if not pitch:
        raise HTTPException(status_code=404, detail="Pitch not found")
    for k, v in body.model_dump(exclude_unset=True).items():
        setattr(pitch, k, v)
    await db.commit()
    await db.refresh(pitch)
    client_result = await db.execute(select(Client.name).where(Client.id == pitch.client_id))
    cn = client_result.scalar_one_or_none()
    return _pitch_response(pitch, cn[0] if cn else None)


@router.delete("/{pitch_id}")
async def delete_pitch(pitch_id: str, db: DbSession, current_user: CurrentUser):
    result = await db.execute(select(Pitch).where(Pitch.id == pitch_id))
    pitch = result.scalar_one_or_none()
    if not pitch:
        raise HTTPException(status_code=404, detail="Pitch not found")
    await db.delete(pitch)
    await db.commit()
    return {"success": True, "message": "Pitch deleted successfully"}


@router.post("/{pitch_id}/clone", response_model=PitchResponse, status_code=201)
async def clone_pitch(
    pitch_id: str,
    db: DbSession,
    current_user: CurrentUser,
    title: str | None = None,
    client_id: str | None = None,
):
    result = await db.execute(select(Pitch).where(Pitch.id == pitch_id))
    orig = result.scalar_one_or_none()
    if not orig:
        raise HTTPException(status_code=404, detail="Pitch not found")
    new_client_id = client_id or orig.client_id
    new_title = title or f"{orig.title} (Copy)"
    pitch = Pitch(
        id=generate_id(),
        title=new_title,
        client_id=new_client_id,
        description=orig.description,
        content=orig.content,
        status="pending",
        tags=orig.tags,
        target_audience=orig.target_audience,
        channels=orig.channels,
    )
    db.add(pitch)
    await db.commit()
    await db.refresh(pitch)
    client_result = await db.execute(select(Client.name).where(Client.id == pitch.client_id))
    cn = client_result.scalar_one_or_none()
    return _pitch_response(pitch, cn[0] if cn else None)


@router.post("/compare")
async def compare_pitches(body: dict, db: DbSession, current_user: CurrentUser):
    pitch_ids = body.get("pitchIds", [])[:5]
    if not pitch_ids:
        return {"pitches": [], "differences": []}
    result = await db.execute(select(Pitch).where(Pitch.id.in_(pitch_ids)))
    pitches = result.scalars().all()
    client_ids = list({p.client_id for p in pitches})
    clients_result = await db.execute(select(Client.id, Client.name).where(Client.id.in_(client_ids)))
    client_names = {r[0]: r[1] for r in clients_result.all()}
    items = [_pitch_response(p, client_names.get(p.client_id)) for p in pitches]
    return {"pitches": items, "differences": []}

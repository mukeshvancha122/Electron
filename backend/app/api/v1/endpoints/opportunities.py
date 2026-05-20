"""Opportunity tracker CRUD and AI suggestions."""
from math import ceil
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import CurrentUser, DbSession
from app.models.client import Client
from app.models.opportunity import Opportunity, OpportunityActivity
from app.schemas.opportunity import (
    OpportunityCreate,
    OpportunityListResponse,
    OpportunityResponse,
    OpportunityStatusUpdate,
    OpportunityActivityCreate,
)
from app.utils import generate_id

router = APIRouter(prefix="/opportunities", tags=["opportunity-tracker"])


def _opp_response(o: Opportunity, client_name: Optional[str] = None) -> OpportunityResponse:
    return OpportunityResponse(
        id=o.id,
        title=o.title,
        description=o.description,
        client_name=client_name,
        client_id=o.client_id,
        status=o.status,
        type=o.type,
        source=o.source,
        deadline=o.deadline,
        priority=o.priority,
        match_score=o.match_score,
        created_at=o.created_at,
        updated_at=o.updated_at,
        ai_suggestions=o.ai_suggestions,
    )


@router.get("", response_model=OpportunityListResponse)
async def list_opportunities(
    db: DbSession,
    current_user: CurrentUser,
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    search: str | None = None,
    status: str | None = None,
    type: str | None = None,
    client_id: str | None = None,
):
    q = select(Opportunity)
    count_q = select(func.count()).select_from(Opportunity)
    if search:
        s = f"%{search}%"
        q = q.where(
            (Opportunity.title.ilike(s))
            | (Opportunity.description.ilike(s))
            | (Opportunity.source.ilike(s))
        )
        count_q = count_q.where(
            (Opportunity.title.ilike(s))
            | (Opportunity.description.ilike(s))
            | (Opportunity.source.ilike(s))
        )
    if status and status != "all":
        q = q.where(Opportunity.status == status)
        count_q = count_q.where(Opportunity.status == status)
    if type:
        q = q.where(Opportunity.type == type)
        count_q = count_q.where(Opportunity.type == type)
    if client_id:
        q = q.where(Opportunity.client_id == client_id)
        count_q = count_q.where(Opportunity.client_id == client_id)
    total = (await db.execute(count_q)).scalar() or 0
    q = q.order_by(Opportunity.created_at.desc()).offset((page - 1) * limit).limit(limit)
    result = await db.execute(q)
    opportunities = result.scalars().all()
    client_ids = list({o.client_id for o in opportunities if o.client_id})
    client_names = {}
    if client_ids:
        cr = await db.execute(select(Client.id, Client.name).where(Client.id.in_(client_ids)))
        client_names = {r[0]: r[1] for r in cr.all()}
    status_counts = {}
    for st in ["open", "in-progress", "won", "lost"]:
        c = await db.execute(select(func.count()).select_from(Opportunity).where(Opportunity.status == st))
        status_counts[st] = c.scalar() or 0
    status_counts["all"] = total
    return OpportunityListResponse(
        opportunities=[_opp_response(o, client_names.get(o.client_id) if o.client_id else None) for o in opportunities],
        pagination={"page": page, "limit": limit, "total": total, "totalPages": ceil(total / limit) or 1},
        status_counts=status_counts,
        type_counts={},
    )


@router.get("/{opp_id}", response_model=OpportunityResponse)
async def get_opportunity(opp_id: str, db: DbSession, current_user: CurrentUser):
    result = await db.execute(select(Opportunity).where(Opportunity.id == opp_id))
    opp = result.scalar_one_or_none()
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")
    client_name = None
    if opp.client_id:
        cr = await db.execute(select(Client.name).where(Client.id == opp.client_id))
        row = cr.scalar_one_or_none()
        client_name = row[0] if row else None
    return _opp_response(opp, client_name)


@router.post("", response_model=OpportunityResponse, status_code=201)
async def create_opportunity(body: OpportunityCreate, db: DbSession, current_user: CurrentUser):
    client_id = body.client_ids[0] if body.client_ids else None
    opp = Opportunity(
        id=generate_id(),
        title=body.title,
        description=body.description,
        type=body.type,
        source=body.source,
        deadline=body.deadline,
        priority=body.priority,
        client_id=client_id,
    )
    db.add(opp)
    await db.commit()
    await db.refresh(opp)
    client_name = None
    if opp.client_id:
        cr = await db.execute(select(Client.name).where(Client.id == opp.client_id))
        row = cr.scalar_one_or_none()
        client_name = row[0] if row else None
    return _opp_response(opp, client_name)


@router.put("/{opp_id}/status", response_model=OpportunityResponse)
async def update_opportunity_status(
    opp_id: str,
    body: OpportunityStatusUpdate,
    db: DbSession,
    current_user: CurrentUser,
):
    result = await db.execute(select(Opportunity).where(Opportunity.id == opp_id))
    opp = result.scalar_one_or_none()
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")
    opp.status = body.status
    if body.notes:
        act = OpportunityActivity(
            id=generate_id(),
            opportunity_id=opp_id,
            action="status_update",
            notes=body.notes,
            user_id=current_user.id,
        )
        db.add(act)
    await db.commit()
    await db.refresh(opp)
    client_name = None
    if opp.client_id:
        cr = await db.execute(select(Client.name).where(Client.id == opp.client_id))
        row = cr.scalar_one_or_none()
        client_name = row[0] if row else None
    return _opp_response(opp, client_name)


@router.get("/{opp_id}/suggestions")
async def get_ai_suggestions(opp_id: str, db: DbSession, current_user: CurrentUser):
    result = await db.execute(select(Opportunity).where(Opportunity.id == opp_id))
    opp = result.scalar_one_or_none()
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")
    suggestions = opp.ai_suggestions or []
    return {"suggestions": suggestions}


@router.post("/{opp_id}/activity")
async def log_activity(
    opp_id: str,
    body: OpportunityActivityCreate,
    db: DbSession,
    current_user: CurrentUser,
):
    result = await db.execute(select(Opportunity).where(Opportunity.id == opp_id))
    if not result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Opportunity not found")
    act = OpportunityActivity(
        id=generate_id(),
        opportunity_id=opp_id,
        action=body.action,
        notes=body.notes,
        user_id=current_user.id,
    )
    db.add(act)
    await db.commit()
    return {"success": True, "activity": {"id": act.id, "action": act.action, "notes": act.notes}}

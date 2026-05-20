"""Client profiles CRUD."""
from math import ceil

from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import CurrentUser, DbSession
from app.models.client import Client
from app.schemas.client import ClientCreate, ClientListResponse, ClientResponse, ClientUpdate
from app.utils import generate_id

router = APIRouter(prefix="/clients", tags=["clients"])


def _client_response(c: Client) -> ClientResponse:
    return ClientResponse(
        id=c.id,
        client_id=c.client_id,
        name=c.name,
        image=c.image,
        tags=c.tags or [],
        description=c.description,
        bio=c.bio,
        industry=c.industry,
        status=c.status,
        total_pitches=c.total_pitches,
        tone_style=c.tone_style or [],
        availability=c.availability,
        achievements=c.achievements or [],
        press_mentions=c.press_mentions or [],
        email=c.email,
        location=c.location,
        social_media=c.social_media,
        created_at=c.created_at,
        updated_at=c.updated_at,
    )


@router.get("", response_model=ClientListResponse)
async def list_clients(
    db: DbSession,
    current_user: CurrentUser,
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    search: str | None = None,
    status: str | None = None,
    industry: str | None = None,
):
    q = select(Client)
    count_q = select(func.count()).select_from(Client)
    if search:
        s = f"%{search}%"
        q = q.where(
            (Client.name.ilike(s)) | (Client.client_id.ilike(s)) | (Client.industry.ilike(s))
        )
        count_q = count_q.where(
            (Client.name.ilike(s)) | (Client.client_id.ilike(s)) | (Client.industry.ilike(s))
        )
    if status:
        q = q.where(Client.status == status)
        count_q = count_q.where(Client.status == status)
    if industry:
        q = q.where(Client.industry == industry)
        count_q = count_q.where(Client.industry == industry)
    total = (await db.execute(count_q)).scalar() or 0
    q = q.offset((page - 1) * limit).limit(limit).order_by(Client.name)
    result = await db.execute(q)
    clients = result.scalars().all()
    return ClientListResponse(
        clients=[_client_response(c) for c in clients],
        pagination={
            "page": page,
            "limit": limit,
            "total": total,
            "totalPages": ceil(total / limit) if limit else 0,
        },
    )


@router.get("/{client_id}", response_model=ClientResponse)
async def get_client(client_id: str, db: DbSession, current_user: CurrentUser):
    result = await db.execute(select(Client).where(Client.id == client_id))
    client = result.scalar_one_or_none()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    return _client_response(client)


def _next_client_id(db_session, last_id: str | None) -> str:
    """Generate next CLI-XXX id; sync helper - we'll do in-memory for async."""
    if not last_id:
        return "CLI-001"
    try:
        num = int(last_id.replace("CLI-", ""))
        return f"CLI-{num + 1:03d}"
    except Exception:
        return "CLI-001"


@router.post("", response_model=ClientResponse, status_code=201)
async def create_client(
    body: ClientCreate,
    db: DbSession,
    current_user: CurrentUser,
):
    last = await db.execute(select(Client.client_id).order_by(Client.client_id.desc()).limit(1))
    last_row = last.scalar_one_or_none()
    next_id = "CLI-001"
    if last_row:
        try:
            num = int(last_row[0].replace("CLI-", ""))
            next_id = f"CLI-{num + 1:03d}"
        except Exception:
            pass
    client = Client(
        id=generate_id(),
        client_id=next_id,
        name=body.name,
        description=body.description,
        bio=body.bio,
        industry=body.industry,
        status=body.status,
        email=body.email,
        location=body.location,
        tags=body.tags,
        tone_style=body.tone_style,
        social_media=body.social_media,
    )
    db.add(client)
    await db.commit()
    await db.refresh(client)
    return _client_response(client)


@router.put("/{client_id}", response_model=ClientResponse)
async def update_client(
    client_id: str,
    body: ClientUpdate,
    db: DbSession,
    current_user: CurrentUser,
):
    result = await db.execute(select(Client).where(Client.id == client_id))
    client = result.scalar_one_or_none()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    for k, v in body.model_dump(exclude_unset=True).items():
        setattr(client, k, v)
    await db.commit()
    await db.refresh(client)
    return _client_response(client)


@router.delete("/{client_id}", status_code=200)
async def delete_client(client_id: str, db: DbSession, current_user: CurrentUser):
    result = await db.execute(select(Client).where(Client.id == client_id))
    client = result.scalar_one_or_none()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    await db.delete(client)
    await db.commit()
    return {"success": True, "message": "Client deleted successfully"}

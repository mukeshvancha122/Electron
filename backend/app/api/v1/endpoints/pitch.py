"""AI pitch generation: run-model, drafts, media opportunities, ai-chat."""
from math import ceil
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import CurrentUser, DbSession
from app.models.client import Client
from app.models.conversation import Conversation, ConversationMessage
from app.models.opportunity import MediaOpportunity
from app.models.pitch import PitchDraft
from app.schemas.pitch import (
    AIChatRequest,
    AIChatResponse,
    MediaOpportunityCreate,
    MediaOpportunityResponse,
    PitchDraftResponse,
    RunModelRequest,
)
from app.services.aws_bedrock import generate_pitch_from_opportunity
from app.utils import generate_id

router = APIRouter(prefix="/pitch", tags=["pitch-generation"])


@router.post("/run-model")
async def run_model(
    body: RunModelRequest,
    db: DbSession,
    current_user: CurrentUser,
):
    """Generate pitch via Bedrock and store draft."""
    result = await db.execute(select(Client).where(Client.id == body.client_id))
    client = result.scalar_one_or_none()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    context = f"Name: {client.name}. Industry: {client.industry or 'N/A'}. Description: {client.description or 'N/A'}. Bio: {client.bio or 'N/A'}."
    content = generate_pitch_from_opportunity(body.media_text, context, tone=body.tone or "professional")
    draft = PitchDraft(
        id=generate_id(),
        client_id=body.client_id,
        content=content,
        format=body.format or "text",
        status="completed",
        metadata={"wordCount": len(content.split()), "tone": body.tone},
    )
    db.add(draft)
    await db.commit()
    return {
        "success": True,
        "draftId": draft.id,
        "message": "Pitch generated successfully",
        "status": "completed",
    }


@router.get("/drafts/{draft_id}", response_model=PitchDraftResponse)
async def get_draft(draft_id: str, db: DbSession, current_user: CurrentUser):
    result = await db.execute(select(PitchDraft).where(PitchDraft.id == draft_id))
    draft = result.scalar_one_or_none()
    if not draft:
        raise HTTPException(status_code=404, detail="Draft not found")
    return PitchDraftResponse(
        id=draft.id,
        client_id=draft.client_id,
        content=draft.content,
        format=draft.format,
        status=draft.status,
        created_at=draft.created_at,
        metadata=draft.metadata_,
    )


@router.get("/drafts")
async def get_drafts_by_client(
    client_id: str,
    db: DbSession,
    current_user: CurrentUser,
):
    result = await db.execute(
        select(PitchDraft).where(PitchDraft.client_id == client_id).order_by(PitchDraft.created_at.desc()).limit(1)
    )
    draft = result.scalar_one_or_none()
    if not draft:
        raise HTTPException(status_code=404, detail="No draft found")
    return PitchDraftResponse(
        id=draft.id,
        client_id=draft.client_id,
        content=draft.content,
        format=draft.format,
        status=draft.status,
        created_at=draft.created_at,
        metadata=draft.metadata_,
    )


@router.get("/drafts/{draft_id}/download")
async def download_draft(
    draft_id: str,
    format: str = Query("docx", regex="^(docx|txt)$"),
    db: DbSession = Depends(),
    current_user: CurrentUser = Depends(),
):
    result = await db.execute(select(PitchDraft).where(PitchDraft.id == draft_id))
    draft = result.scalar_one_or_none()
    if not draft:
        raise HTTPException(status_code=404, detail="Draft not found")
    from fastapi.responses import PlainTextResponse
    if format == "txt":
        return PlainTextResponse(content=draft.content or "")
    # docx would require python-docx; return text for now
    return PlainTextResponse(content=draft.content or "", media_type="text/plain")


@router.post("/media-opportunities", response_model=MediaOpportunityResponse, status_code=201)
async def create_media_opportunity(
    body: MediaOpportunityCreate,
    db: DbSession,
    current_user: CurrentUser,
):
    mo = MediaOpportunity(
        id=generate_id(),
        text=body.text,
        source=body.source,
        deadline=body.deadline,
    )
    db.add(mo)
    await db.commit()
    await db.refresh(mo)
    return MediaOpportunityResponse(
        id=mo.id,
        text=mo.text,
        attached_file=mo.attached_file,
        source=mo.source,
        deadline=mo.deadline,
        created_at=mo.created_at,
    )


@router.get("/media-opportunities")
async def list_media_opportunities(
    db: DbSession,
    current_user: CurrentUser,
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
):
    q = select(MediaOpportunity)
    total = (await db.execute(select(func.count()).select_from(MediaOpportunity))).scalar() or 0
    q = q.order_by(MediaOpportunity.created_at.desc()).offset((page - 1) * limit).limit(limit)
    result = await db.execute(q)
    items = result.scalars().all()
    return {
        "opportunities": [
            {
                "id": m.id,
                "text": m.text,
                "attachedFile": m.attached_file,
                "source": m.source,
                "deadline": m.deadline,
                "createdAt": m.created_at,
            }
            for m in items
        ],
        "pagination": {"page": page, "limit": limit, "total": total, "totalPages": ceil(total / limit) or 1},
    }


@router.get("/conversations")
async def list_conversations(
    db: DbSession,
    current_user: CurrentUser,
    client_id: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
):
    q = select(Conversation).where(Conversation.user_id == current_user.id)
    if client_id:
        q = q.where(Conversation.client_id == client_id)
    q = q.order_by(Conversation.created_at.desc()).offset((page - 1) * limit).limit(limit)
    result = await db.execute(q)
    convs = result.scalars().all()
    total = (await db.execute(select(func.count()).select_from(Conversation).where(Conversation.user_id == current_user.id))).scalar() or 0
    return {
        "conversations": [{"id": c.id, "title": c.title, "clientId": c.client_id, "lastMessage": c.created_at, "messageCount": 0} for c in convs],
        "pagination": {"page": page, "limit": limit, "total": total, "totalPages": ceil(total / limit) or 1},
    }


@router.get("/conversations/{conv_id}/messages")
async def get_conversation_messages(conv_id: str, db: DbSession, current_user: CurrentUser):
    result = await db.execute(select(Conversation).where(Conversation.id == conv_id).where(Conversation.user_id == current_user.id))
    if not result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Conversation not found")
    result = await db.execute(select(ConversationMessage).where(ConversationMessage.conversation_id == conv_id).order_by(ConversationMessage.created_at))
    messages = result.scalars().all()
    return {
        "conversationId": conv_id,
        "messages": [{"id": m.id, "text": m.text, "timestamp": m.created_at, "type": m.type} for m in messages],
    }


@router.post("/ai-chat", response_model=AIChatResponse)
async def ai_chat(body: AIChatRequest, db: DbSession, current_user: CurrentUser):
    """Conversational AI for pitch assistance; uses Bedrock."""
    from app.services.aws_bedrock import invoke_claude
    prompt = body.message
    if body.context:
        prompt = f"Context: {body.context}\n\nUser: {body.message}"
    if body.client_id:
        result = await db.execute(select(Client).where(Client.id == body.client_id))
        client = result.scalar_one_or_none()
        if client:
            prompt = f"Client: {client.name}. {client.description or ''}\n\n{prompt}"
    response_text = invoke_claude(prompt, system="You are a PR assistant helping with pitch ideas and copy.")
    conv_id = body.conversation_id
    if not conv_id:
        conv = Conversation(
            id=generate_id(),
            client_id=body.client_id,
            user_id=current_user.id,
            title=body.message[:80],
        )
        db.add(conv)
        await db.commit()
        conv_id = conv.id
    msg_user = ConversationMessage(id=generate_id(), conversation_id=conv_id, text=body.message, type="user")
    msg_ai = ConversationMessage(id=generate_id(), conversation_id=conv_id, text=response_text, type="ai")
    db.add(msg_user)
    db.add(msg_ai)
    await db.commit()
    return AIChatResponse(success=True, response=response_text, conversation_id=conv_id, suggestions=None)

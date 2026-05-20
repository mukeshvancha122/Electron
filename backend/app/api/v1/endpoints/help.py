"""Help & support: articles, tickets."""
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import CurrentUser, DbSession

router = APIRouter(prefix="/help", tags=["help-support"])


@router.get("/articles")
async def get_help_articles(
    db: DbSession,
    current_user: CurrentUser,
    category: str | None = None,
    search: str | None = None,
):
    articles = [
        {"id": "1", "title": "Getting Started with Pitch Generation", "category": "Pitch Generation", "content": "Article content...", "tags": ["beginner", "pitch"], "views": 150},
    ]
    return {"articles": articles}


@router.post("/tickets")
async def submit_support_ticket(body: dict, db: DbSession, current_user: CurrentUser):
    return {"success": True, "ticket": {"id": "ticket_1", "subject": body.get("subject", ""), "status": "open"}}


@router.get("/tickets")
async def get_support_tickets(db: DbSession, current_user: CurrentUser):
    return {"tickets": []}

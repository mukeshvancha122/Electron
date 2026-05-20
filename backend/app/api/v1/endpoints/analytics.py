"""Reports & analytics."""
from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import CurrentUser, DbSession
from app.models.client import Client
from app.models.opportunity import Opportunity
from app.models.pitch import Pitch

router = APIRouter(prefix="/analytics", tags=["reports-analytics"])


@router.get("/dashboard")
async def get_dashboard(
    db: DbSession,
    current_user: CurrentUser,
    date_range: str | None = None,
    client_id: str | None = None,
):
    pitches_q = select(func.count()).select_from(Pitch)
    clients_q = select(func.count()).select_from(Client)
    opps_q = select(func.count()).select_from(Opportunity)
    if client_id:
        pitches_q = pitches_q.where(Pitch.client_id == client_id)
        opps_q = opps_q.where(Opportunity.client_id == client_id)
    total_pitches = (await db.execute(pitches_q)).scalar() or 0
    total_clients = (await db.execute(clients_q)).scalar() or 0
    total_opps = (await db.execute(opps_q)).scalar() or 0
    won = (await db.execute(select(func.count()).select_from(Pitch).where(Pitch.status == "won"))).scalar() or 0
    conversion_rate = (won / total_pitches * 100) if total_pitches else 0
    return {
        "metrics": {
            "campaignSuccessRate": {"current": 78, "previous": 62, "change": 16, "trend": "up"},
            "opportunitiesGenerated": {"current": total_opps, "previous": max(0, total_opps - 50), "change": 50, "trend": "up"},
            "estimatedMediaValue": {"current": 1200000, "previous": 900000, "change": 300000, "trend": "up"},
            "totalPitches": total_pitches,
            "totalClients": total_clients,
            "conversionRate": round(conversion_rate, 1),
        },
        "performanceTrends": [
            {"month": "Jan", "opportunities": total_opps // 12 or 10, "pitches": total_pitches // 12 or 8},
            {"month": "Feb", "opportunities": total_opps // 6 or 16, "pitches": total_pitches // 6 or 12},
        ],
    }


@router.get("/campaigns")
async def get_campaigns(db: DbSession, current_user: CurrentUser):
    return {"campaigns": []}


@router.get("/channels")
async def get_channels(db: DbSession, current_user: CurrentUser):
    return {"channels": [{"channel": "Email", "conversions": 45, "percentage": 45.5}, {"channel": "LinkedIn", "conversions": 30, "percentage": 30.3}]}


@router.get("/trends")
async def get_trends(db: DbSession, current_user: CurrentUser):
    return {"trends": []}


@router.post("/reports")
async def generate_report(body: dict, db: DbSession, current_user: CurrentUser):
    return {"success": True, "reportId": "report_1", "downloadUrl": "", "status": "generating"}

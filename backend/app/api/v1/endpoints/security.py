"""Security status and activity."""
from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import CurrentUser, DbSession

router = APIRouter(prefix="/security", tags=["security-status"])


@router.get("/status")
async def get_security_status(current_user: CurrentUser):
    return {
        "score": 95,
        "status": "Excellent",
        "lastScan": "2024-12-08T10:00:00Z",
        "compliance": [
            {"id": "gdpr", "name": "GDPR Compliance", "subtitle": "General Data Protection Regulation", "encryption": "AES-256", "status": "Compliant", "statusText": "All requirements met"},
            {"id": "ccpa", "name": "CCPA Compliance", "subtitle": "California Consumer Privacy Act", "encryption": "AES-256", "status": "Compliant", "statusText": "All requirements met"},
        ],
        "recommendations": [{"id": "rec_1", "title": "Enable Two-Factor Authentication", "description": "Add an extra layer of security", "action": "Enable 2FA", "icon": "🔒"}],
    }


@router.get("/activity")
async def get_security_activity(
    db: DbSession,
    current_user: CurrentUser,
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
):
    return {"activities": [], "pagination": {"page": page, "limit": limit, "total": 0, "totalPages": 0}}


@router.post("/scan")
async def run_security_scan(current_user: CurrentUser):
    return {"success": True, "scanId": "scan_1", "status": "running", "estimatedTime": 300}


@router.get("/recommendations")
async def get_recommendations(current_user: CurrentUser):
    return {"recommendations": [{"id": "rec_1", "title": "Enable Two-Factor Authentication", "description": "Add an extra layer of security to your account", "action": "Enable 2FA", "icon": "🔒", "priority": "high"}]}

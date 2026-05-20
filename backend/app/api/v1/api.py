"""API v1 router - mounts all endpoint routers under /api/v1."""
from fastapi import APIRouter

from app.api.v1.endpoints import (
    analytics,
    auth,
    clients,
    data_importer,
    editorial,
    help as help_,
    notifications,
    opportunities,
    pitch,
    pitches,
    security,
    workspace,
)

api_router = APIRouter()

api_router.include_router(auth.router)
api_router.include_router(clients.router)
api_router.include_router(pitches.router)
api_router.include_router(pitch.router)
api_router.include_router(opportunities.router)
api_router.include_router(editorial.router)
api_router.include_router(analytics.router)
api_router.include_router(notifications.router)
api_router.include_router(workspace.router)
api_router.include_router(data_importer.router)
api_router.include_router(security.router)
api_router.include_router(help_.router)

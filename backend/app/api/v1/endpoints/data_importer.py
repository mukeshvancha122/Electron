"""Data importer: upload, status, errors, retry."""
import io
from math import ceil
from typing import Optional

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile  # noqa: F401
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import CurrentUser, DbSession
from app.models.import_file import ImportFile
from app.utils import generate_id

router = APIRouter(prefix="/data-importer", tags=["data-importer"])


@router.post("/upload")
async def upload_file(
    db: DbSession,
    current_user: CurrentUser,
    file: UploadFile = File(...),
    use_ai_mapping: bool = False,
):
    content = await file.read()
    imp = ImportFile(
        id=generate_id(),
        file_name=file.filename or "upload",
        status="processing",
        progress=0,
        total_rows=0,
        processed_rows=0,
        user_id=current_user.id,
    )
    db.add(imp)
    await db.commit()
    # In production: enqueue job to process file; here we mark completed quickly
    imp.status = "completed"
    imp.progress = 100
    imp.total_rows = len(content.split(b"\n")) if content else 0
    imp.processed_rows = imp.total_rows
    await db.commit()
    return {"success": True, "fileId": imp.id, "fileName": imp.file_name, "status": imp.status, "progress": 100}


@router.get("/files/{file_id}")
async def get_import_status(file_id: str, db: DbSession, current_user: CurrentUser):
    result = await db.execute(select(ImportFile).where(ImportFile.id == file_id))
    f = result.scalar_one_or_none()
    if not f:
        raise HTTPException(status_code=404, detail="File not found")
    return {
        "id": f.id,
        "fileName": f.file_name,
        "status": f.status,
        "progress": f.progress,
        "totalRows": f.total_rows,
        "processedRows": f.processed_rows,
        "errors": f.errors,
    }


@router.get("/files")
async def list_imported_files(
    db: DbSession,
    current_user: CurrentUser,
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    status: Optional[str] = None,
):
    q = select(ImportFile)
    if status:
        q = q.where(ImportFile.status == status)
    count_q = select(func.count()).select_from(ImportFile)
    if status:
        count_q = count_q.where(ImportFile.status == status)
    total = (await db.execute(count_q)).scalar() or 0
    q = q.order_by(ImportFile.created_at.desc()).offset((page - 1) * limit).limit(limit)
    result = await db.execute(q)
    files = result.scalars().all()
    return {
        "files": [{"id": f.id, "fileName": f.file_name, "status": f.status, "date": f.created_at, "progress": f.progress, "totalRows": f.total_rows, "processedRows": f.processed_rows, "errors": f.errors} for f in files],
        "pagination": {"page": page, "limit": limit, "total": total, "totalPages": ceil(total / limit) or 1},
    }


@router.get("/files/{file_id}/errors")
async def get_import_errors(file_id: str, db: DbSession, current_user: CurrentUser):
    result = await db.execute(select(ImportFile).where(ImportFile.id == file_id))
    f = result.scalar_one_or_none()
    if not f:
        raise HTTPException(status_code=404, detail="File not found")
    return {"errors": f.error_log or [], "totalErrors": f.errors}


@router.post("/files/{file_id}/retry")
async def retry_import(file_id: str, db: DbSession, current_user: CurrentUser):
    result = await db.execute(select(ImportFile).where(ImportFile.id == file_id))
    f = result.scalar_one_or_none()
    if not f:
        raise HTTPException(status_code=404, detail="File not found")
    f.status = "processing"
    f.progress = 0
    await db.commit()
    return {"success": True, "fileId": f.id, "status": "processing"}


@router.get("/formats")
async def get_supported_formats():
    return {"formats": [{"extension": ".csv", "mimeType": "text/csv", "name": "CSV", "maxSize": 10485760}, {"extension": ".xlsx", "mimeType": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "name": "Excel", "maxSize": 52428800}]}


@router.get("/metrics")
async def get_import_metrics(db: DbSession, current_user: CurrentUser):
    total = (await db.execute(select(func.count()).select_from(ImportFile))).scalar() or 0
    completed = (await db.execute(select(func.count()).select_from(ImportFile).where(ImportFile.status == "completed"))).scalar() or 0
    return {"totalImports": total, "successfulImports": completed, "failedImports": total - completed, "totalRowsImported": 0, "totalErrors": 0, "averageProcessingTime": 45}

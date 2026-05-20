"""Editorial review hub: submissions and reviews."""
from math import ceil
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import CurrentUser, DbSession
from app.models.editorial import EditorialReview, EditorialSubmission
from app.models.pitch import Pitch
from app.models.user import User
from app.schemas.editorial import (
    AuthorSchema,
    AssignReviewerRequest,
    ReviewSubmitRequest,
    SubmissionCreate,
    SubmissionListResponse,
    SubmissionResponse,
)
from app.utils import generate_id

router = APIRouter(prefix="/editorial", tags=["editorial-review"])


async def _author_for_user(db: AsyncSession, user_id: str) -> Optional[AuthorSchema]:
    result = await db.execute(select(User).where(User.id == user_id))
    u = result.scalar_one_or_none()
    if not u:
        return None
    return AuthorSchema(name=u.name, image=u.image, role=u.role)


@router.get("/submissions", response_model=SubmissionListResponse)
async def list_submissions(
    db: DbSession,
    current_user: CurrentUser,
    status: str | None = None,
    priority: str | None = None,
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
):
    q = select(EditorialSubmission)
    count_q = select(func.count()).select_from(EditorialSubmission)
    if status and status != "all":
        q = q.where(EditorialSubmission.status == status)
        count_q = count_q.where(EditorialSubmission.status == status)
    if priority:
        q = q.where(EditorialSubmission.priority == priority)
        count_q = count_q.where(EditorialSubmission.priority == priority)
    total = (await db.execute(count_q)).scalar() or 0
    q = q.order_by(EditorialSubmission.submitted_at.desc()).offset((page - 1) * limit).limit(limit)
    result = await db.execute(q)
    subs = result.scalars().all()
    author_ids = list({s.author_id for s in subs})
    authors = {}
    for aid in author_ids:
        authors[aid] = await _author_for_user(db, aid)
    items = []
    for s in subs:
        pitch_result = await db.execute(select(Pitch.content).where(Pitch.id == s.pitch_id))
        content = pitch_result.scalar_one_or_none()
        reviews_result = await db.execute(
            select(EditorialReview).where(EditorialReview.submission_id == s.id)
        )
        reviews = reviews_result.scalars().all()
        review_list = []
        for r in reviews:
            assignee = await _author_for_user(db, r.assignee_id)
            review_list.append({
                "id": r.id,
                "assignee": assignee.model_dump() if assignee else {},
                "status": r.status,
                "comments": r.comments,
                "reviewDate": r.review_date,
            })
        items.append(
            SubmissionResponse(
                id=s.id,
                title=s.title,
                author=authors.get(s.author_id),
                description=s.description,
                submitted_date=s.submitted_at,
                overview=s.overview,
                status=s.status,
                priority=s.priority,
                client_id=s.client_id,
                pitch_id=s.pitch_id,
                content=content[0] if content else None,
                reviews=review_list,
            )
        )
    r1 = await db.execute(select(func.count()).select_from(EditorialSubmission).where(EditorialSubmission.status == "pending"))
    r2 = await db.execute(select(func.count()).select_from(EditorialSubmission).where(EditorialSubmission.status == "in-review"))
    r3 = await db.execute(select(func.count()).select_from(EditorialSubmission).where(EditorialSubmission.status == "approved"))
    r4 = await db.execute(select(func.count()).select_from(EditorialSubmission).where(EditorialSubmission.status == "rejected"))
    stats = {
        "totalSubmissions": total,
        "pending": r1.scalar() or 0,
        "inReview": r2.scalar() or 0,
        "approved": r3.scalar() or 0,
        "rejected": r4.scalar() or 0,
    }
    return SubmissionListResponse(
        submissions=items,
        stats=stats,
        pagination={"page": page, "limit": limit, "total": total, "totalPages": ceil(total / limit) or 1},
    )


@router.get("/submissions/{sub_id}", response_model=SubmissionResponse)
async def get_submission(sub_id: str, db: DbSession, current_user: CurrentUser):
    result = await db.execute(select(EditorialSubmission).where(EditorialSubmission.id == sub_id))
    s = result.scalar_one_or_none()
    if not s:
        raise HTTPException(status_code=404, detail="Submission not found")
    author = await _author_for_user(db, s.author_id)
    pitch_result = await db.execute(select(Pitch.content).where(Pitch.id == s.pitch_id))
    content = pitch_result.scalar_one_or_none()
    reviews_result = await db.execute(select(EditorialReview).where(EditorialReview.submission_id == s.id))
    reviews = reviews_result.scalars().all()
    review_list = []
    for r in reviews:
        assignee = await _author_for_user(db, r.assignee_id)
        review_list.append({
            "id": r.id,
            "assignee": assignee.model_dump() if assignee else {},
            "status": r.status,
            "lastUpdated": r.updated_at,
            "comments": r.comments,
            "reviewDate": r.review_date,
        })
    return SubmissionResponse(
        id=s.id,
        title=s.title,
        author=author,
        description=s.description,
        submitted_date=s.submitted_at,
        overview=s.overview,
        status=s.status,
        priority=s.priority,
        client_id=s.client_id,
        pitch_id=s.pitch_id,
        content=content[0] if content else None,
        reviews=review_list,
    )


@router.post("/submissions", status_code=201)
async def create_submission(body: SubmissionCreate, db: DbSession, current_user: CurrentUser):
    pitch_result = await db.execute(select(Pitch).where(Pitch.id == body.pitch_id))
    if not pitch_result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Pitch not found")
    sub = EditorialSubmission(
        id=generate_id(),
        pitch_id=body.pitch_id,
        title=body.title,
        description=body.description,
        overview=body.overview,
        priority=body.priority,
        author_id=current_user.id,
        status="pending",
    )
    db.add(sub)
    await db.commit()
    await db.refresh(sub)
    return {"success": True, "submission": {"id": sub.id, "title": sub.title, "status": sub.status}}


@router.post("/submissions/{sub_id}/review")
async def submit_review(
    sub_id: str,
    body: ReviewSubmitRequest,
    db: DbSession,
    current_user: CurrentUser,
):
    result = await db.execute(select(EditorialSubmission).where(EditorialSubmission.id == sub_id))
    sub = result.scalar_one_or_none()
    if not sub:
        raise HTTPException(status_code=404, detail="Submission not found")
    review = EditorialReview(
        id=generate_id(),
        submission_id=sub_id,
        assignee_id=current_user.id,
        status=body.action,
        comments=body.comments,
    )
    db.add(review)
    sub.status = body.action
    await db.commit()
    return {"success": True, "review": {"id": review.id, "status": review.status, "comments": review.comments}}


@router.post("/submissions/{sub_id}/assign")
async def assign_reviewer(
    sub_id: str,
    body: AssignReviewerRequest,
    db: DbSession,
    current_user: CurrentUser,
):
    result = await db.execute(select(EditorialSubmission).where(EditorialSubmission.id == sub_id))
    if not result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Submission not found")
    review = EditorialReview(
        id=generate_id(),
        submission_id=sub_id,
        assignee_id=body.reviewer_id,
        status="pending",
    )
    db.add(review)
    await db.commit()
    assignee = await _author_for_user(db, body.reviewer_id)
    return {"success": True, "review": {"id": review.id, "assignee": assignee.model_dump() if assignee else {}, "status": "pending"}}

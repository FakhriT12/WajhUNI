from typing import Literal
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.models import RatingSubmission, University
from app.schemas.universities import UniversityDetail, UniversitySummary

router = APIRouter(prefix="/universities", tags=["universities"])

UniversityType = Literal["public", "private", "grandes_ecoles"]


def _review_count():
    return func.coalesce(
        select(func.count(RatingSubmission.id))
        .where(
            RatingSubmission.university_id == University.id,
            RatingSubmission.moderation_status == "approved",
        )
        .scalar_subquery(),
        0,
    )


@router.get("", response_model=list[UniversitySummary])
async def list_universities(
    university_type: UniversityType | None = Query(None, alias="type"),
    governorate: str | None = Query(None, min_length=1, max_length=100),
    search: str | None = Query(None, min_length=1, max_length=255),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    page_size: int | None = Query(None, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
) -> list[UniversitySummary]:
    statement = select(University, _review_count().label("review_count"))
    if university_type is not None:
        statement = statement.where(University.type == university_type)
    if governorate is not None:
        statement = statement.where(University.governorate.ilike(governorate))
    if search is not None:
        search_pattern = f"%{search}%"
        statement = statement.where(
            University.name_ar.ilike(search_pattern)
            | University.name_fr.ilike(search_pattern)
            | University.acronym.ilike(search_pattern)
        )

    effective_limit = page_size if page_size is not None else limit
    statement = (
        statement.order_by(University.name_fr, University.id)
        .offset((page - 1) * effective_limit)
        .limit(effective_limit)
    )
    result = await db.execute(statement)

    return [
        UniversitySummary.model_validate(university).model_copy(
            update={"review_count": review_count}
        )
        for university, review_count in result.all()
    ]


@router.get("/{university_id}", response_model=UniversityDetail)
async def get_university(
    university_id: UUID,
    db: AsyncSession = Depends(get_db),
) -> UniversityDetail:
    result = await db.execute(
        select(University, _review_count().label("review_count")).where(
            University.id == university_id
        )
    )
    row = result.one_or_none()
    if row is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="University not found.",
        )

    university, review_count = row
    return UniversityDetail.model_validate(university).model_copy(
        update={"review_count": review_count}
    )

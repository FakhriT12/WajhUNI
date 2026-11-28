from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class UniversitySummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name_ar: str
    name_fr: str
    acronym: str
    type: str
    governorate: str
    review_count: int = 0


class UniversityDetail(UniversitySummary):
    neighborhood: str | None
    address: str | None
    latitude: float | None
    longitude: float | None
    nearest_transport: str | None
    website_url: str | None
    description: str | None
    is_active: bool
    created_at: datetime

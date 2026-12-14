from datetime import datetime
from typing import Literal
from pydantic import BaseModel, Field


WrongDataReason = Literal[
    "missing_ramp",
    "no_elevator",
    "no_accessible_parking",
    "inaccurate_score",
    "closed_or_moved",
    "other",
]


class PlaceOut(BaseModel):
    id: str
    name: str
    category: str | None = None
    lat: float
    lng: float
    address: str | None = None
    has_ramp: bool = False
    has_elevator: bool = False
    accessible_parking: bool = False
    wheelchair_friendly: bool = False
    quiet: bool = False
    rating: float | None = None
    verified_count: int = 0
    last_verified_at: datetime | None = None
    source: str | None = None
    accessibility_score: int
    score_breakdown: list[str]
    distance_km: float | None = None


class PlaceVerifyOut(BaseModel):
    place_id: str
    verified_count: int
    last_verified_at: datetime


class WrongDataReportIn(BaseModel):
    reason: WrongDataReason
    note: str | None = Field(default=None, max_length=500)


class PlaceWrongDataReportOut(BaseModel):
    id: str
    place_id: str
    reason: WrongDataReason
    note: str | None = None
    created_at: datetime | None = None


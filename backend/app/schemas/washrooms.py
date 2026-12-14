from datetime import date, datetime
from pydantic import BaseModel
from app.schemas.places import WrongDataReason


class WashroomOut(BaseModel):
    id: str
    name: str
    lat: float
    lng: float
    address: str | None = None
    cleanliness_rating: float | None = None
    verified: bool = False
    last_verified: date | None = None
    verified_count: int = 0
    last_verified_at: datetime | None = None
    source: str | None = None
    distance_km: float | None = None


class WashroomVerifyOut(BaseModel):
    washroom_id: str
    verified_count: int
    last_verified_at: datetime
    verified: bool = True


class WashroomWrongDataReportOut(BaseModel):
    id: str
    washroom_id: str
    reason: WrongDataReason
    note: str | None = None
    created_at: datetime | None = None


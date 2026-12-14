from fastapi import APIRouter, Depends, Request
from app.core.auth import get_current_user, get_optional_user
from app.core.limiter import limiter
from app.schemas.places import (
    PlaceOut,
    PlaceVerifyOut,
    PlaceWrongDataReportOut,
    WrongDataReportIn,
)
from app.services import places as places_service

router = APIRouter(prefix="/places", tags=["places"])


@router.get("", response_model=list[PlaceOut])
def get_places(
    ramp: bool | None = None,
    elevator: bool | None = None,
    parking: bool | None = None,
    wheelchair: bool | None = None,
    quiet: bool | None = None,
    lat: float | None = None,
    lng: float | None = None,
    radius_km: float | None = None,
):
    return places_service.list_places(
        ramp=ramp,
        elevator=elevator,
        parking=parking,
        wheelchair=wheelchair,
        quiet=quiet,
        lat=lat,
        lng=lng,
        radius_km=radius_km,
    )


@router.get("/{place_id}", response_model=PlaceOut)
def get_place(place_id: str):
    return places_service.get_place(place_id)


@router.post("/{place_id}/verify", response_model=PlaceVerifyOut)
@limiter.limit("10/minute")
async def verify_place(
    request: Request,
    place_id: str,
    user_id: str = Depends(get_current_user),
):
    return places_service.verify_place(place_id=place_id, user_id=user_id)


@router.post("/{place_id}/report-wrong-data", response_model=PlaceWrongDataReportOut)
@limiter.limit("10/minute")
async def report_wrong_data(
    request: Request,
    place_id: str,
    payload: WrongDataReportIn,
    user_id: str | None = Depends(get_optional_user),
):
    return places_service.report_wrong_data(
        place_id=place_id,
        reason=payload.reason,
        note=payload.note,
        user_id=user_id,
    )


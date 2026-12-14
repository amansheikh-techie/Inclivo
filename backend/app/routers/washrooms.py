from fastapi import APIRouter, Depends, Request
from app.core.auth import get_current_user, get_optional_user
from app.core.limiter import limiter
from app.schemas.places import WrongDataReportIn
from app.schemas.washrooms import (
    WashroomOut,
    WashroomVerifyOut,
    WashroomWrongDataReportOut,
)
from app.services import washrooms as washrooms_service

router = APIRouter(prefix="/washrooms", tags=["washrooms"])


@router.get("", response_model=list[WashroomOut])
def get_washrooms(
    lat: float | None = None,
    lng: float | None = None,
    radius_km: float | None = None,
    verified: bool | None = None,
):
    return washrooms_service.list_washrooms(
        lat=lat,
        lng=lng,
        radius_km=radius_km,
        verified=verified,
    )


@router.post("/{washroom_id}/verify", response_model=WashroomVerifyOut)
@limiter.limit("10/minute")
async def verify_washroom(
    request: Request,
    washroom_id: str,
    user_id: str = Depends(get_current_user),
):
    return washrooms_service.verify_washroom(
        washroom_id=washroom_id,
        user_id=user_id,
    )


@router.post(
    "/{washroom_id}/report-wrong-data",
    response_model=WashroomWrongDataReportOut,
)
@limiter.limit("10/minute")
async def report_wrong_data(
    request: Request,
    washroom_id: str,
    payload: WrongDataReportIn,
    user_id: str | None = Depends(get_optional_user),
):
    return washrooms_service.report_wrong_data(
        washroom_id=washroom_id,
        reason=payload.reason,
        note=payload.note,
        user_id=user_id,
    )


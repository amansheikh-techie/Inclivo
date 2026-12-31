from fastapi import APIRouter, Depends
from app.core.auth import get_current_user
from app.schemas.emergency_card import (
    EmergencyCardDeleteOut,
    EmergencyCardOut,
    EmergencyCardPayload,
)
from app.services import emergency_card as card_service

router = APIRouter(prefix="/emergency-card", tags=["emergency-card"])


@router.get("", response_model=EmergencyCardOut)
def get_emergency_card(user_id: str = Depends(get_current_user)):
    return card_service.get_card(user_id)


@router.put("", response_model=EmergencyCardOut)
def update_emergency_card(
    payload: EmergencyCardPayload, user_id: str = Depends(get_current_user)
):
    return card_service.upsert_card(user_id, payload)


@router.delete("", response_model=EmergencyCardDeleteOut)
def delete_emergency_card(user_id: str = Depends(get_current_user)):
    return card_service.delete_card(user_id)

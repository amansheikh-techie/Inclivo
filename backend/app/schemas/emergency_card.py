from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, field_validator


class EmergencyCardPayload(BaseModel):
    model_config = ConfigDict(extra="forbid")

    display_name: str = Field(default="", max_length=120)
    emergency_contact_name: str | None = Field(default=None, max_length=120)
    emergency_contact_phone: str | None = Field(default=None, max_length=40)
    notes: str | None = Field(default=None, max_length=500)

    @field_validator("display_name")
    @classmethod
    def strip_display_name(cls, value: str) -> str:
        return value.strip()

    @field_validator("emergency_contact_name", "emergency_contact_phone", "notes")
    @classmethod
    def normalize_optional_text(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned if cleaned else None


class EmergencyCardOut(EmergencyCardPayload):
    user_id: str
    updated_at: datetime | None = None


class EmergencyCardDeleteOut(BaseModel):
    deleted: bool
    user_id: str

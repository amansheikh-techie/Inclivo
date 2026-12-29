from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, field_validator

NeedOption = Literal["vision", "hearing", "mobility", "cognitive"]
TextSizeOption = Literal["normal", "large", "xlarge"]
PassportLanguage = Literal["en", "hi", "te", "ta", "kn", "mr", "bn"]


class PassportPayload(BaseModel):
    model_config = ConfigDict(extra="forbid")

    text_size: TextSizeOption = "normal"
    high_contrast: bool = False
    dyslexia_font: bool = False
    language: PassportLanguage = "en"
    needs: list[NeedOption] = Field(default_factory=list)
    captions_default: bool = False
    emergency_contact_name: str | None = Field(default=None, max_length=120)
    emergency_contact_phone: str | None = Field(default=None, max_length=40)

    @field_validator("needs")
    @classmethod
    def deduplicate_needs(cls, values: list[NeedOption]) -> list[NeedOption]:
        return list(dict.fromkeys(values))

    @field_validator("emergency_contact_name", "emergency_contact_phone")
    @classmethod
    def normalize_optional_text(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned if cleaned else None


class PassportOut(PassportPayload):
    user_id: str
    updated_at: datetime | None = None


class PassportDeleteOut(BaseModel):
    deleted: bool
    user_id: str


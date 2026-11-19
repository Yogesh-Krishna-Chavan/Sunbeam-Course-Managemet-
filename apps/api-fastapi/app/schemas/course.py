from datetime import date
from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

VALID_STATUSES = {"PLANNED", "ACTIVE", "COMPLETED", "ARCHIVED"}


def clean_required_text(value: str) -> str:
    value = value.strip()
    if not value:
        raise ValueError("Must be a non-empty string.")
    return value


class CoursePayload(BaseModel):
    """Request validation for both course create and update operations."""

    model_config = ConfigDict(extra="forbid")
    code: str | None = Field(default=None, max_length=50)
    name: str | None = Field(default=None, max_length=200)
    description: str | None = None
    startDate: date | None = None
    endDate: date | None = None
    status: str | None = None

    @field_validator("code", "name")
    @classmethod
    def clean_required_fields(cls, value: str | None) -> str | None:
        return clean_required_text(value) if value is not None else value

    @field_validator("description")
    @classmethod
    def clean_description(cls, value: str | None) -> str | None:
        return value.strip() if value is not None else None

    @field_validator("status")
    @classmethod
    def validate_status(cls, value: str | None) -> str | None:
        if value is not None and value not in VALID_STATUSES:
            raise ValueError("Invalid status.")
        return value

    @model_validator(mode="after")
    def dates_are_in_order(self):
        if self.startDate and self.endDate and self.endDate < self.startDate:
            raise ValueError("endDate must be on or after startDate.")
        return self


class ModulePayload(BaseModel):
    """Request validation for both module create and update operations."""

    model_config = ConfigDict(extra="forbid")
    code: str | None = Field(default=None, max_length=50)
    name: str | None = Field(default=None, max_length=200)
    description: str | None = None
    plannedHours: float | None = Field(default=None, ge=0)
    sequenceNo: int | None = Field(default=None, ge=1)
    status: str | None = None

    @field_validator("code", "name")
    @classmethod
    def clean_required_fields(cls, value: str | None) -> str | None:
        return clean_required_text(value) if value is not None else value

    @field_validator("description")
    @classmethod
    def clean_description(cls, value: str | None) -> str | None:
        return value.strip() if value is not None else None

    @field_validator("status")
    @classmethod
    def validate_status(cls, value: str | None) -> str | None:
        if value is not None and value not in VALID_STATUSES:
            raise ValueError("Invalid status.")
        return value

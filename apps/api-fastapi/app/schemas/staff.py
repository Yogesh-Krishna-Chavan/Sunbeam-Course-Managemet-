from typing import Annotated
from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


def clean(value: str) -> str:
    value = value.strip()
    if not value:
        raise ValueError("Must be a non-empty string.")
    return value


class StaffCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    email: Annotated[str, Field(max_length=254)]
    password: Annotated[str, Field(min_length=12, max_length=128)]
    employeeCode: Annotated[str, Field(max_length=50)]
    firstName: Annotated[str, Field(max_length=100)]
    lastName: Annotated[str, Field(max_length=100)]
    phone: str | None = Field(default=None, max_length=30)
    designation: str | None = Field(default=None, max_length=120)

    @field_validator("email")
    @classmethod
    def valid_email(cls, value: str) -> str:
        value = clean(value).lower()
        if (
            value.count("@") != 1
            or "." not in value.split("@", 1)[1]
            or any(char.isspace() for char in value)
        ):
            raise ValueError("Must be a valid email address.")
        return value

    @field_validator("employeeCode", "firstName", "lastName")
    @classmethod
    def non_empty_required(cls, value: str) -> str:
        return clean(value)

    @field_validator("phone", "designation")
    @classmethod
    def clean_optional(cls, value: str | None) -> str | None:
        return None if value is None else clean(value)


class StaffUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    email: Annotated[str | None, Field(default=None, max_length=254)]
    password: Annotated[str | None, Field(default=None, min_length=12, max_length=128)]
    employeeCode: Annotated[str | None, Field(default=None, max_length=50)]
    firstName: Annotated[str | None, Field(default=None, max_length=100)]
    lastName: Annotated[str | None, Field(default=None, max_length=100)]
    phone: str | None = Field(default=None, max_length=30)
    designation: str | None = Field(default=None, max_length=120)
    isActive: bool | None = None

    @model_validator(mode="after")
    def requires_value(self):
        if not self.model_fields_set:
            raise ValueError("At least one editable field is required.")
        return self

    @field_validator("email")
    @classmethod
    def valid_email(cls, value: str | None) -> str | None:
        if value is None:
            return value
        value = clean(value).lower()
        if (
            value.count("@") != 1
            or "." not in value.split("@", 1)[1]
            or any(char.isspace() for char in value)
        ):
            raise ValueError("Must be a valid email address.")
        return value

    @field_validator(
        "email",
        "password",
        "employeeCode",
        "firstName",
        "lastName",
        "isActive",
        mode="before",
    )
    @classmethod
    def required_updates_cannot_be_null(cls, value):
        if value is None:
            raise ValueError("Must not be null.")
        return value

    @field_validator("employeeCode", "firstName", "lastName", "phone", "designation")
    @classmethod
    def clean_optional(cls, value: str | None) -> str | None:
        return None if value is None else clean(value)


class StaffListQuery(BaseModel):
    model_config = ConfigDict(extra="forbid")
    page: int = Field(default=1, ge=1)
    pageSize: int = Field(default=20, ge=1, le=100)
    search: str | None = Field(default=None, max_length=100)
    isActive: bool | None = None

    @field_validator("search")
    @classmethod
    def clean_search(cls, value: str | None) -> str | None:
        return value.strip() or None if value is not None else None

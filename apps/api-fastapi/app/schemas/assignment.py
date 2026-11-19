from datetime import date, datetime
from pydantic import BaseModel, ConfigDict, Field, model_validator


class AssignmentPayload(BaseModel):
    model_config = ConfigDict(extra="forbid")
    staffId: int | None = Field(default=None, gt=0)
    courseId: int | None = Field(default=None, gt=0)
    moduleId: int | None = Field(default=None, gt=0)
    assignedFrom: date | None = None
    assignedTo: date | None = None
    assignmentRole: str | None = Field(default=None, max_length=100)
    isActive: bool | None = None

    @model_validator(mode="after")
    def dates(self):
        if (
            self.assignedFrom
            and self.assignedTo
            and self.assignedTo < self.assignedFrom
        ):
            raise ValueError("assignedTo must be on or after assignedFrom.")
        return self


class SchedulePayload(BaseModel):
    model_config = ConfigDict(extra="forbid")
    assignmentId: int | None = Field(default=None, gt=0)
    startsAt: datetime | None = None
    endsAt: datetime | None = None
    location: str | None = Field(default=None, max_length=200)
    sessionType: str | None = None
    status: str | None = None

    @model_validator(mode="after")
    def times(self):
        if self.startsAt and self.endsAt and self.endsAt <= self.startsAt:
            raise ValueError("endsAt must be after startsAt.")
        return self

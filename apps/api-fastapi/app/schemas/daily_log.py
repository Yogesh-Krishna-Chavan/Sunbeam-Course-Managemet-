from datetime import date
from pydantic import BaseModel, ConfigDict, Field


class DailyLogPayload(BaseModel):
    model_config = ConfigDict(extra="forbid")
    scheduleId: int | None = Field(None, gt=0)
    workDate: date | None = None
    actualHours: float | None = Field(None, gt=0, le=24)
    workDescription: str | None = Field(None, min_length=1)


class ReviewPayload(BaseModel):
    model_config = ConfigDict(extra="forbid")
    remark: str | None = None

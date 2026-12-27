from datetime import datetime

from pydantic import BaseModel, ConfigDict


class SessionRef(BaseModel):
    session_id: str


class SessionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    mentor_id: str
    student_id: str | None
    status: str
    start_time: datetime

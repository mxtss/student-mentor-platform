import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base, now


class MentorSession(Base):
    __tablename__ = "sessions"
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    mentor_id: Mapped[str] = mapped_column(ForeignKey("profiles.id"))
    student_id: Mapped[str | None] = mapped_column(ForeignKey("profiles.id"), nullable=True)
    status: Mapped[str] = mapped_column(String(10), default="waiting")
    start_time: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=now)
    code: Mapped[str] = mapped_column(Text, default="# Start coding here\n")

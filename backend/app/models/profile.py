
from sqlalchemy import String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class Profile(Base):
    __tablename__ = "profiles"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    email: Mapped[str] = mapped_column(String(320))
    role: Mapped[str] = mapped_column(String(10))

    full_name: Mapped[str | None] = mapped_column(String(120), nullable=True)

    approval_status: Mapped[str] = mapped_column(
        String(20),
        default="not_required"
    )

    application_details: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )

import os
import uuid
from datetime import datetime, timezone

from dotenv import load_dotenv
from pathlib import Path
from sqlalchemy import DateTime, ForeignKey, String, Text, create_engine, text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, sessionmaker

load_dotenv(Path(__file__).resolve().parents[2] / ".env")
# Name the driver explicitly: newer SQLAlchemy would otherwise look for psycopg 3.
url = os.environ["DATABASE_URL"].replace("postgresql://", "postgresql+psycopg2://", 1)
engine = create_engine(url, pool_pre_ping=True)
SessionLocal = sessionmaker(engine, expire_on_commit=False)


def now():
    return datetime.now(timezone.utc)


class Base(DeclarativeBase):
    pass


def init_db():
    from app import models  # noqa: F401  (registers the tables)

    Base.metadata.create_all(engine)
    # Supabase exposes public tables through its own API; RLS with no policies blocks that.
    if engine.dialect.name == "postgresql":
        with engine.begin() as conn:
            for table in Base.metadata.tables:
                conn.execute(text(f"ALTER TABLE {table} ENABLE ROW LEVEL SECURITY"))

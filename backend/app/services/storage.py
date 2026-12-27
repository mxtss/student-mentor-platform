from sqlalchemy import select

from app.core.database import SessionLocal
from app.models import Message, MentorSession


def chat_json(m: Message):
    return {"sender_id": m.sender_id, "message": m.message, "timestamp": m.timestamp.isoformat()}


def load(session_id: str, user_id: str):
    with SessionLocal() as db:
        s = db.get(MentorSession, session_id)
        if not s or s.status == "ended" or user_id not in (s.mentor_id, s.student_id):
            return None
        history = db.scalars(select(Message).where(Message.session_id == session_id).order_by(Message.id))
        return s.code, [chat_json(m) for m in history]


def save_code(session_id: str, code: str):
    with SessionLocal() as db:
        s = db.get(MentorSession, session_id)
        if s:
            s.code = code
            db.commit()


def save_message(session_id: str, user_id: str, body: str):
    with SessionLocal() as db:
        m = Message(session_id=session_id, sender_id=user_id, message=body)
        db.add(m)
        db.commit()
        return chat_json(m)

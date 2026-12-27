from fastapi import APIRouter, Depends, HTTPException
from fastapi.concurrency import run_in_threadpool
from sqlalchemy import or_, select, update

from app.core.database import SessionLocal
from app.core.security import current_user
from app.models import MentorSession, Profile
from app.schemas.session import SessionOut, SessionRef
from app.services.rooms import close_room

router = APIRouter(prefix="/sessions", tags=["sessions"])


def member_session(db, session_id: str, user: Profile) -> MentorSession:
    s = db.get(MentorSession, session_id)
    if not s or user.id not in (s.mentor_id, s.student_id):
        raise HTTPException(404, "Session not found")
    return s


@router.get("")
def my_sessions(user: Profile = Depends(current_user)):
    with SessionLocal() as db:
        q = (select(MentorSession)
             .where(or_(MentorSession.mentor_id == user.id, MentorSession.student_id == user.id))
             .order_by(MentorSession.start_time.desc()).limit(20))
        return [SessionOut.model_validate(s) for s in db.scalars(q)]



@router.post("/create")
def create(user: Profile = Depends(current_user)):
    if user.role != "mentor":
        raise HTTPException(403, "Only mentors can create sessions")

    if user.approval_status != "approved":
        raise HTTPException(
            403,
            "Your mentor application is awaiting approval."
            if user.approval_status == "pending"
            else "Your mentor account is not approved."
        )

    with SessionLocal() as db:
        s = MentorSession(mentor_id=user.id)
        db.add(s)
        db.commit()
        return SessionOut.model_validate(s)


@router.post("/join")
def join(ref: SessionRef, user: Profile = Depends(current_user)):
    if user.role != "student":
        raise HTTPException(403, "Only students can join sessions")
    session_id = ref.session_id.strip()
    with SessionLocal() as db:
        # One atomic update, so two students cannot take the same seat.
        db.execute(update(MentorSession)
                   .where(MentorSession.id == session_id, MentorSession.student_id.is_(None),
                          MentorSession.status == "waiting")
                   .values(student_id=user.id, status="active"))
        db.commit()
        s = db.get(MentorSession, session_id)
        if not s or s.student_id != user.id or s.status == "ended":
            raise HTTPException(404, "Session not found, full or ended")
        return SessionOut.model_validate(s)


@router.post("/end")
async def end(ref: SessionRef, user: Profile = Depends(current_user)):
    def mark_ended():
        with SessionLocal() as db:
            s = member_session(db, ref.session_id, user)
            if s.mentor_id != user.id:
                raise HTTPException(403, "Only the mentor can end the session")
            s.status = "ended"
            db.commit()
            return SessionOut.model_validate(s)

    result = await run_in_threadpool(mark_ended)
    await close_room(ref.session_id)
    return result


@router.get("/{session_id}")
def get_session(session_id: str, user: Profile = Depends(current_user)):
    with SessionLocal() as db:
        return SessionOut.model_validate(member_session(db, session_id, user))

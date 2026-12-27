
import json

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select

from app.core.database import SessionLocal
from app.core.security import current_user
from app.models import Profile

router = APIRouter(prefix="/admin", tags=["admin"])


def require_admin(user: Profile = Depends(current_user)):
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user


@router.get("/applications")
def list_applications(_: Profile = Depends(require_admin)):
    with SessionLocal() as db:
        profiles = db.scalars(
            select(Profile).where(
                Profile.role == "mentor",
                Profile.approval_status.in_(["pending", "approved", "rejected"]),
            )
        ).all()

        result = []
        for profile in profiles:
            try:
                details = json.loads(profile.application_details or "{}")
            except (TypeError, ValueError):
                details = {}

            result.append({
                "id": profile.id,
                "email": profile.email,
                "full_name": profile.full_name,
                "approval_status": profile.approval_status,
                "application_details": details,
            })

        return result


@router.post("/applications/{user_id}/approve")
def approve_application(
    user_id: str,
    _: Profile = Depends(require_admin),
):
    with SessionLocal() as db:
        profile = db.get(Profile, user_id)

        if not profile or profile.role != "mentor":
            raise HTTPException(status_code=404, detail="Mentor application not found")

        profile.approval_status = "approved"
        db.commit()

        return {"message": "Mentor approved", "user_id": user_id}


@router.post("/applications/{user_id}/reject")
def reject_application(
    user_id: str,
    _: Profile = Depends(require_admin),
):
    with SessionLocal() as db:
        profile = db.get(Profile, user_id)

        if not profile or profile.role != "mentor":
            raise HTTPException(status_code=404, detail="Mentor application not found")

        profile.approval_status = "rejected"
        db.commit()

        return {"message": "Mentor application rejected", "user_id": user_id}

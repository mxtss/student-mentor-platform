from fastapi import APIRouter, Depends

from app.core.security import current_user
from app.models import Profile

router = APIRouter(tags=["users"])


@router.get("/me")
def me(user: Profile = Depends(current_user)):
    return {
    "id": user.id,
    "email": user.email,
    "role": user.role,
    "approval_status": user.approval_status,
}

import json
import os

import httpx
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.core.database import SessionLocal
from app.models import Profile

bearer = HTTPBearer()


def user_from_token(token: str) -> Profile:
    """Verify a Supabase access token and return the matching profile."""
    try:
        res = httpx.get(
            f"{os.environ['SUPABASE_URL'].rstrip('/')}/auth/v1/user",
            headers={
                "Authorization": f"Bearer {token}",
                "apikey": os.environ["SUPABASE_ANON_KEY"],
            },
            timeout=10,
        )
    except httpx.HTTPError:
        raise HTTPException(503, "Auth service unreachable")

    if res.status_code != 200:
        raise HTTPException(401, "Invalid or expired token")

    data = res.json()
    metadata = data.get("user_metadata") or {}

    with SessionLocal() as db:
        profile = db.get(Profile, data["id"])

        if profile is None:
            requested_role = metadata.get("role")
            role = "mentor" if requested_role == "mentor" else "student"

            full_name = metadata.get("full_name")
            if not isinstance(full_name, str):
                full_name = None

            application = metadata.get("application_details")
            if isinstance(application, dict):
                application = json.dumps(application)
            elif not isinstance(application, str):
                application = None

            profile = Profile(
                id=data["id"],
                email=data.get("email") or "",
                role=role,
                full_name=full_name[:120] if full_name else None,
                application_details=application,
                approval_status=(
                    "pending" if role == "mentor" else "not_required"
                ),
            )

            db.add(profile)
            db.commit()
            db.refresh(profile)

        return profile


def current_user(
    cred: HTTPAuthorizationCredentials = Depends(bearer),
) -> Profile:
    return user_from_token(cred.credentials)

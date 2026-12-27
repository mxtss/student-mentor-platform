import os, sys
os.environ.update(DATABASE_URL="sqlite:///test.db", SUPABASE_URL="x", SUPABASE_ANON_KEY="x")
sys.path.insert(0, os.getcwd()); os.path.exists("test.db") and os.remove("test.db")
from app import main
from app.api import realtime
from app.core import security as auth
from app.core.database import SessionLocal
from app.models import Profile
from fastapi.testclient import TestClient
def fake(t):
    with SessionLocal() as db:
        p = db.get(Profile, t) or Profile(id=t, email=t+"@x.io", role=t)
        db.add(p); db.commit(); return p
auth.user_from_token = realtime.user_from_token = fake
H = lambda t: {"Authorization": "Bearer " + t}
with TestClient(main.app) as c:
    s = c.post("/sessions/create", headers=H("mentor")).json()["id"]
    assert c.post("/sessions/join", json={"session_id": s}, headers=H("student")).json()["status"] == "active"
    assert len(c.get("/sessions", headers=H("student")).json()) == 1
    with c.websocket_connect(f"/ws/session/{s}") as a:
        a.send_json({"token": "mentor"}); assert a.receive_json()["type"] == "welcome"
        with c.websocket_connect(f"/ws/session/{s}") as b:
            b.send_json({"token": "student"}); assert b.receive_json()["peer"]
            assert a.receive_json()["type"] == "peer-joined"
            a.send_json({"type": "code", "code": "print(1)"}); assert b.receive_json()["code"] == "print(1)"
            b.send_json({"type": "chat", "message": "hi"}); assert a.receive_json()["message"] == "hi"; b.receive_json()
            b.send_json({"type": "offer", "sdp": {}}); assert a.receive_json()["type"] == "offer"
            b.close(); assert a.receive_json()["type"] == "peer-left"
        assert c.post("/sessions/end", json={"session_id": s}, headers=H("mentor")).status_code == 200
        assert a.receive_json()["type"] == "ended"
    assert c.get(f"/sessions/{s}", headers=H("student")).json()["status"] == "ended"
print("ALL PASSED")

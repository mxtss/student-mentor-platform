"""WebSocket endpoint: code sync, chat and WebRTC signaling."""
import asyncio

from fastapi import APIRouter, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.concurrency import run_in_threadpool

from app.core.security import user_from_token
from app.services.rooms import broadcast, live_code, rooms, send
from app.services.storage import load, save_code, save_message

router = APIRouter(tags=["realtime"])
SIGNALS = {"offer", "answer", "ice"}


@router.websocket("/ws/session/{session_id}")
async def session_socket(ws: WebSocket, session_id: str):
    await ws.accept()
    try:
        # The token arrives as the first message so it never appears in URL logs.
        first = await asyncio.wait_for(ws.receive_json(), timeout=10)
        user = await run_in_threadpool(user_from_token, str(first.get("token", "")))
        state = await run_in_threadpool(load, session_id, user.id)
    except HTTPException as e:
        return await ws.close(4401 if e.status_code == 401 else 1011)
    except WebSocketDisconnect:
        return
    except Exception:
        return await ws.close(1011)
    if state is None:
        return await ws.close(4403)

    room = rooms.setdefault(session_id, {})
    old = room.get(user.id)
    room[user.id] = ws
    if old:
        try:
            await old.close(4001)  # same account opened elsewhere
        except Exception:
            pass
    code, history = state
    await send(ws, {"type": "welcome", "code": live_code.get(session_id, code), "history": history,
                    "peer": len(room) > 1})
    await broadcast(session_id, {"type": "peer-joined"}, exclude=user.id)
    try:
        while True:
            data = await ws.receive_json()
            kind = data.get("type")
            if rooms.get(session_id, {}).get(user.id) is not ws:
                break
            if kind == "code" and isinstance(data.get("code"), str) and len(data["code"]) <= 100_000:
                live_code[session_id] = data["code"]
                await broadcast(session_id, {"type": "code", "code": data["code"]}, exclude=user.id)
            elif kind == "chat":
                body = str(data.get("message", "")).strip()[:2000]
                if body:
                    saved = await run_in_threadpool(save_message, session_id, user.id, body)
                    await broadcast(session_id, {"type": "chat", **saved})
            elif kind in SIGNALS:
                await broadcast(session_id, data, exclude=user.id)
    except (WebSocketDisconnect, ValueError, AttributeError, RuntimeError):
        pass
    finally:
        if rooms.get(session_id, {}).get(user.id) is ws:
            del rooms[session_id][user.id]
            await broadcast(session_id, {"type": "peer-left"})
            if session_id in live_code:
                await run_in_threadpool(save_code, session_id, live_code[session_id])

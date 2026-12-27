"""In-memory rooms: who is connected and the latest editor text."""
from fastapi import WebSocket
from fastapi.concurrency import run_in_threadpool

from app.services.storage import save_code

rooms: dict[str, dict[str, WebSocket]] = {}
live_code: dict[str, str] = {}


async def send(ws: WebSocket, data: dict):
    try:
        await ws.send_json(data)
    except Exception:
        pass  # peer already gone; its own handler cleans up


async def broadcast(session_id: str, data: dict, exclude: str | None = None):
    for user_id, ws in list(rooms.get(session_id, {}).items()):
        if user_id != exclude:
            await send(ws, data)


async def close_room(session_id: str):
    code = live_code.pop(session_id, None)
    if code is not None:
        await run_in_threadpool(save_code, session_id, code)
    for ws in list(rooms.pop(session_id, {}).values()):
        await send(ws, {"type": "ended"})
        try:
            await ws.close(4000)
        except Exception:
            pass

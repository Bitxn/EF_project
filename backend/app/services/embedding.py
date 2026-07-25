"""
Session store: keeps parsed codebase context and chat history in memory.
In production, replace with Redis or a database.
"""
from typing import Dict, List, Any, Optional
from datetime import datetime, timedelta
import threading

_store: Dict[str, dict] = {}
_lock = threading.Lock()

SESSION_TTL_HOURS = 24

def create_session(session_id: str, codebase_context: str, analysis: Optional[dict] = None):
    with _lock:
        _store[session_id] = {
            "context": codebase_context,
            "analysis": analysis,
            "chat_history": [],
            "created_at": datetime.utcnow(),
            "pdf_path": None,
        }

def get_session(session_id: str) -> Optional[dict]:
    with _lock:
        session = _store.get(session_id)
        if not session:
            return None
        # TTL check
        age = datetime.utcnow() - session["created_at"]
        if age > timedelta(hours=SESSION_TTL_HOURS):
            del _store[session_id]
            return None
        return session

def update_analysis(session_id: str, analysis: dict):
    with _lock:
        if session_id in _store:
            _store[session_id]["analysis"] = analysis

def add_chat_message(session_id: str, role: str, content: str):
    with _lock:
        if session_id in _store:
            _store[session_id]["chat_history"].append({
                "role": role,
                "content": content,
                "timestamp": datetime.utcnow().isoformat(),
            })

def get_chat_history(session_id: str) -> List[dict]:
    with _lock:
        session = _store.get(session_id)
        return session["chat_history"] if session else []

def set_pdf_path(session_id: str, path: str):
    with _lock:
        if session_id in _store:
            _store[session_id]["pdf_path"] = path

def session_exists(session_id: str) -> bool:
    return get_session(session_id) is not None

def cleanup_expired():
    """Remove expired sessions."""
    with _lock:
        now = datetime.utcnow()
        expired = [
            sid for sid, s in _store.items()
            if now - s["created_at"] > timedelta(hours=SESSION_TTL_HOURS)
        ]
        for sid in expired:
            del _store[sid]
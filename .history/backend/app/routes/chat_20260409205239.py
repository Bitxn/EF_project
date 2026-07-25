from fastapi import APIRouter, HTTPException
from app.models.request_models import ChatRequest
from app.services import embedding as store
from app.services.gemini_service import chat_with_codebase
from app.core.config import get_settings

router = APIRouter()
settings = get_settings()


@router.post("/chat")
async def chat(req: ChatRequest):
    """Answer a developer question about the codebase."""
    session = store.get_session(req.session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found or expired")

    if not req.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")

    if not settings.gemini_api_key:
        raise HTTPException(status_code=503, detail="Gemini API key not configured")

    # Add user message to history
    store.add_chat_message(req.session_id, "user", req.message)

    history = store.get_chat_history(req.session_id)

    try:
        result = chat_with_codebase(
            context=session["context"],
            history=history,
            user_message=req.message,
        )

        # Store assistant response
        store.add_chat_message(req.session_id, "assistant", result["answer"])

        return {
            "session_id": req.session_id,
            "answer": result["answer"],
            "relevant_files": result.get("relevant_files", []),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Chat error: {str(e)}")


@router.get("/chat/history/{session_id}")
async def get_history(session_id: str):
    """Return full chat history for a session."""
    session = store.get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return {"session_id": session_id, "history": store.get_chat_history(session_id)}


@router.delete("/chat/history/{session_id}")
async def clear_history(session_id: str):
    """Clear chat history (keep codebase context)."""
    session = store.get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    session["chat_history"] = []
    return {"message": "Chat history cleared"}
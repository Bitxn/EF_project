import os
import shutil
import tempfile
from typing import List
from fastapi import APIRouter, UploadFile, File, HTTPException, Form
from fastapi.responses import JSONResponse

from app.services.parser import parse_uploaded_files
from app.services import embedding as store
from app.core.security import encrypt_bytes, decrypt_bytes
from app.utils import generate_session_id
from app.core.config import get_settings
from app.core.constants import ARCHIVE_EXTENSIONS

router = APIRouter()
settings = get_settings()

UPLOAD_DIR = os.path.abspath(settings.upload_dir)
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/upload")
async def upload_files(files: List[UploadFile] = File(...)):
    """
    Accept one or more files (or a zip/archive).
    Files are encrypted at rest immediately after parsing.
    Returns session_id + metadata.
    """
    if not files:
        raise HTTPException(status_code=400, detail="No files uploaded")

    session_id = generate_session_id()
    tmp_dir = tempfile.mkdtemp()

    try:
        file_pairs = []  # (original_name, tmp_path)
        for upload in files:
            tmp_path = os.path.join(tmp_dir, upload.filename or "unknown")
            os.makedirs(os.path.dirname(tmp_path), exist_ok=True)
            content = await upload.read()
            if len(content) == 0:
                continue
            with open(tmp_path, "wb") as f:
                f.write(content)
            file_pairs.append((upload.filename or "unknown", tmp_path))

        if not file_pairs:
            raise HTTPException(status_code=400, detail="All uploaded files were empty")

        # Parse the codebase
        codebase = parse_uploaded_files(file_pairs)

        if not codebase.files:
            raise HTTPException(
                status_code=422,
                detail="No readable code files found. Supported: .py .js .ts .java .go .rs etc."
            )

        # Build context string
        context_str = codebase.to_context_string()

        # Encrypt context at rest
        session_dir = os.path.join(UPLOAD_DIR, session_id)
        os.makedirs(session_dir, exist_ok=True)
        encrypted = encrypt_bytes(context_str.encode("utf-8"))
        with open(os.path.join(session_dir, "context.enc"), "wb") as f:
            f.write(encrypted)

        # Store in session (in-memory, plain for fast access during session)
        store.create_session(session_id, context_str)

        # Build response
        languages = sorted(codebase.languages - {"Unknown"})

        return {
            "session_id": session_id,
            "files_processed": len(codebase.files),
            "total_lines": codebase.total_lines,
            "languages": languages,
            "file_tree": codebase.file_tree,
            "errors": codebase.errors[:10],
            "message": f"Successfully processed {len(codebase.files)} files across {len(languages)} languages.",
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Processing error: {str(e)}")
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


@router.get("/session/{session_id}/status")
async def session_status(session_id: str):
    """Check if a session exists and is valid."""
    session = store.get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found or expired")
    return {
        "session_id": session_id,
        "status": "active",
        "has_analysis": session.get("analysis") is not None,
        "chat_messages": len(session.get("chat_history", [])),
    }
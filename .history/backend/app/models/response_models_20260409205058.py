from pydantic import BaseModel
from typing import Optional, List, Dict, Any

# ── Request models ──────────────────────────────────────────────
class ChatRequest(BaseModel):
    session_id: str
    message: str

class AnalyzeRequest(BaseModel):
    session_id: str

# ── Response models ─────────────────────────────────────────────
class FileInfo(BaseModel):
    path: str
    language: str
    size: int
    lines: int

class UploadResponse(BaseModel):
    session_id: str
    files_processed: int
    total_lines: int
    languages: List[str]
    file_tree: Dict[str, Any]
    message: str

class AnalysisResult(BaseModel):
    session_id: str
    summary: str
    architecture: str
    key_components: List[Dict[str, str]]
    tech_stack: List[str]
    entry_points: List[str]
    dependencies: List[str]
    patterns: List[str]
    onboarding_guide: str

class ChatResponse(BaseModel):
    session_id: str
    answer: str
    relevant_files: List[str]

class PDFResponse(BaseModel):
    session_id: str
    download_url: str
    message: str

class StatusResponse(BaseModel):
    session_id: str
    status: str
    progress: int
    message: str
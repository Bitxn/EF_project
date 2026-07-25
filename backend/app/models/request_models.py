from pydantic import BaseModel

class ChatRequest(BaseModel):
    session_id: str
    message: str

class AnalyzeRequest(BaseModel):
    session_id: str

class PDFRequest(BaseModel):
    session_id: str
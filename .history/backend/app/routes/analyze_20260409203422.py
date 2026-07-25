from fastapi import APIRouter
from app.services.parser import read_codebase
from app.services.gemini_service import explain_code

router = APIRouter()

@router.post("/")
async def analyze_code(path: str):
    code_content = read_codebase(path)
    explanation = explain_code(code_content)

    return {
        "summary": explanation
    }
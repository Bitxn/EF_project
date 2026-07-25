from fastapi import APIRouter
from app.services.gemini_service import chat_with_code

router = APIRouter()

@router.post("/")
async def chat(query: str, context: str):
    response = chat_with_code(query, context)

    return {
        "response": response
    }
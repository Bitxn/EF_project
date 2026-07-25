import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager

from app.core.config import get_settings
from app.routes import upload, analyze, chat

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    os.makedirs(settings.upload_dir, exist_ok=True)
    print("✅  CodeContext AI backend started")
    print(f"   Upload dir : {settings.upload_dir}")
    print(f"   Gemini key : {'set' if settings.gemini_api_key else '⚠️  NOT SET'}")
    yield
    # Shutdown
    print("CodeContext AI backend stopped")


app = FastAPI(
    title="CodeContext AI",
    description="Upload any codebase → get AI-powered documentation, PDF & chatbot",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS
origins = [o.strip() for o in settings.allowed_origins.split(",")]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routes
app.include_router(upload.router,  prefix="/api", tags=["Upload"])
app.include_router(analyze.router, prefix="/api", tags=["Analyze"])
app.include_router(chat.router,    prefix="/api", tags=["Chat"])


@app.get("/health")
async def health():
    return {"status": "ok", "version": "1.0.0"}


@app.get("/")
async def root():
    return {
        "message": "CodeContext AI API",
        "docs": "/docs",
        "health": "/health",
    }
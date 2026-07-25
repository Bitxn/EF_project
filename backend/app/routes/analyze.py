import os
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from app.models.request_models import AnalyzeRequest, PDFRequest
from app.services import embedding as store
from app.services.gemini_service import analyze_codebase, generate_pdf_content
from app.services.pdf_generator import generate_pdf
from app.core.config import get_settings

router = APIRouter()
settings = get_settings()

UPLOAD_DIR = os.path.abspath(settings.upload_dir)


@router.post("/analyze")
async def analyze(req: AnalyzeRequest):
    """Run full codebase analysis via Gemini."""
    session = store.get_session(req.session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found or expired")

    # Return cached analysis if already done
    if session.get("analysis"):
        return session["analysis"]

    if not settings.gemini_api_key:
        raise HTTPException(status_code=503, detail="Gemini API key not configured")

    try:
        analysis = analyze_codebase(session["context"])
        store.update_analysis(req.session_id, analysis)
        return analysis
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")


@router.post("/generate-pdf")
async def generate_pdf_doc(req: PDFRequest):
    """Generate a PDF documentation file for the codebase."""
    session = store.get_session(req.session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found or expired")

    analysis = session.get("analysis")
    if not analysis:
        raise HTTPException(
            status_code=400,
            detail="Run /analyze first before generating PDF"
        )

    if not settings.gemini_api_key:
        raise HTTPException(status_code=503, detail="Gemini API key not configured")

    try:
        # Generate rich markdown content
        md_content = generate_pdf_content(analysis, session["context"])

        # Create PDF
        session_dir = os.path.join(UPLOAD_DIR, req.session_id)
        os.makedirs(session_dir, exist_ok=True)
        pdf_path = os.path.join(session_dir, "documentation.pdf")

        generate_pdf(
            output_path=pdf_path,
            analysis=analysis,
            md_content=md_content,
            project_name=analysis.get("summary", "Project")[:60],
        )

        store.set_pdf_path(req.session_id, pdf_path)

        return {
            "session_id": req.session_id,
            "download_url": f"/api/download-pdf/{req.session_id}",
            "message": "PDF generated successfully",
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF generation failed: {str(e)}")


@router.get("/download-pdf/{session_id}")
async def download_pdf(session_id: str):
    """Stream the generated PDF to the client."""
    session = store.get_session(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    pdf_path = session.get("pdf_path")
    if not pdf_path or not os.path.exists(pdf_path):
        raise HTTPException(status_code=404, detail="PDF not yet generated")

    return FileResponse(
        pdf_path,
        media_type="application/pdf",
        filename="codebase-documentation.pdf",
    )
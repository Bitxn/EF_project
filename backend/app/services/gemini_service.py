import os
import json
import re
from typing import List, Dict, Any, Optional
import google.generativeai as genai
from app.core.config import get_settings

settings = get_settings()

# Configure once
genai.configure(api_key=settings.gemini_api_key)

MODEL_NAME = "gemini-2.5-flash"   # free-tier model

def _get_model(system_instruction: str = "") -> genai.GenerativeModel:
    return genai.GenerativeModel(
        model_name=MODEL_NAME,
        system_instruction=system_instruction or None,
    )

def _clean_json(text: str) -> str:
    """Strip markdown code fences from JSON responses."""
    text = re.sub(r"```(?:json)?", "", text)
    text = text.replace("```", "").strip()
    return text


def analyze_codebase(context: str) -> Dict[str, Any]:
    """
    Send full codebase context to Gemini and get a structured analysis.
    Returns a dict matching AnalysisResult fields.
    """
    model = _get_model(
        "You are an expert software architect and senior developer. "
        "Analyze codebases thoroughly and return ONLY valid JSON with no markdown."
    )

    prompt = f"""Analyze this codebase and return a JSON object with exactly these keys:
{{
  "summary": "2-3 paragraph overview of what this software does",
  "architecture": "description of the architecture pattern (MVC, microservices, etc.)",
  "key_components": [
    {{"name": "ComponentName", "description": "what it does", "file": "path/to/file"}}
  ],
  "tech_stack": ["technology1", "technology2"],
  "entry_points": ["main.py", "index.js"],
  "dependencies": ["dependency1", "dependency2"],
  "patterns": ["design pattern or convention used"],
  "onboarding_guide": "Step-by-step guide for a new developer to understand and run this codebase. Include setup steps, key files to read first, and how components interact."
}}

CODEBASE:
{context}

Return ONLY the JSON object, no markdown, no explanation."""

    response = model.generate_content(prompt)
    raw = _clean_json(response.text)
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        # Fallback: extract what we can
        return {
            "summary": response.text[:500],
            "architecture": "Could not parse",
            "key_components": [],
            "tech_stack": [],
            "entry_points": [],
            "dependencies": [],
            "patterns": [],
            "onboarding_guide": response.text,
        }


def chat_with_codebase(
    context: str,
    history: List[Dict[str, str]],
    user_message: str,
) -> Dict[str, Any]:
    """
    Chat about the codebase. Returns answer and relevant files.
    history: [{"role": "user"|"assistant", "content": "..."}]
    """
    model = _get_model(
        "You are a helpful expert developer who deeply understands the provided codebase. "
        "Answer questions accurately, cite specific files and line numbers when relevant. "
        "Be concise but thorough."
    )

    # Build conversation history for Gemini
    gemini_history = []
    for msg in history[:-1]:  # exclude last user message, we'll add it
        role = "user" if msg["role"] == "user" else "model"
        gemini_history.append({"role": role, "parts": [msg["content"]]})

    chat = model.start_chat(history=gemini_history)

    # Inject codebase context on first turn or summarize
    full_message = f"""Based on the following codebase, answer the developer's question.

CODEBASE CONTEXT:
{context[:60000]}

QUESTION: {user_message}

Also list which files are most relevant to this answer in this format at the end:
RELEVANT_FILES: file1.py, file2.js"""

    response = chat.send_message(full_message)
    text = response.text

    # Extract relevant files
    relevant_files = []
    if "RELEVANT_FILES:" in text:
        parts = text.split("RELEVANT_FILES:")
        text = parts[0].strip()
        files_str = parts[1].strip() if len(parts) > 1 else ""
        relevant_files = [f.strip() for f in files_str.split(",") if f.strip()]

    return {"answer": text, "relevant_files": relevant_files}


def generate_pdf_content(analysis: Dict[str, Any], context: str) -> str:
    """Generate rich markdown content for the PDF documentation."""
    model = _get_model(
        "You are a technical writer creating comprehensive developer documentation."
    )

    prompt = f"""Based on this codebase analysis and code, generate comprehensive developer documentation in Markdown format.

ANALYSIS:
{json.dumps(analysis, indent=2)}

CODE SAMPLE (first 20000 chars):
{context[:20000]}

Create a well-structured document with these sections:
1. Executive Summary
2. Project Overview & Purpose
3. Architecture & Design Patterns
4. Technology Stack
5. Project Structure (explain each major directory/file)
6. Key Components & Their Interactions
7. Data Flow & Business Logic
8. Setup & Installation Guide
9. Developer Onboarding (first week guide)
10. Common Tasks & How-Tos
11. Gotchas & Important Notes

Make it detailed, practical, and genuinely useful for a new developer joining the team.
Use markdown formatting with headers, code blocks, and bullet points."""

    response = model.generate_content(prompt)
    return response.text
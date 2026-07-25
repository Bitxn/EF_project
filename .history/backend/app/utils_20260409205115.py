import os
import uuid
import mimetypes
from pathlib import Path
from app.core.constants import SUPPORTED_CODE_EXTENSIONS, IGNORE_DIRS

def generate_session_id() -> str:
    return str(uuid.uuid4())

def get_language(ext: str) -> str:
    mapping = {
        ".py": "Python", ".pyw": "Python", ".pyi": "Python",
        ".js": "JavaScript", ".jsx": "JavaScript (React)", ".mjs": "JavaScript",
        ".ts": "TypeScript", ".tsx": "TypeScript (React)",
        ".java": "Java", ".kt": "Kotlin", ".kts": "Kotlin",
        ".go": "Go", ".rs": "Rust", ".rb": "Ruby", ".php": "PHP",
        ".c": "C", ".cpp": "C++", ".cc": "C++", ".h": "C/C++ Header",
        ".cs": "C#", ".swift": "Swift", ".m": "Objective-C",
        ".html": "HTML", ".htm": "HTML",
        ".css": "CSS", ".scss": "SCSS", ".sass": "SASS",
        ".json": "JSON", ".yaml": "YAML", ".yml": "YAML",
        ".toml": "TOML", ".xml": "XML", ".sql": "SQL",
        ".sh": "Shell", ".bash": "Bash", ".md": "Markdown",
        ".dart": "Dart", ".lua": "Lua", ".r": "R", ".R": "R",
        ".gradle": "Gradle", ".env": "Environment Config",
    }
    return mapping.get(ext.lower(), "Unknown")

def should_ignore(path: str) -> bool:
    parts = Path(path).parts
    return any(part in IGNORE_DIRS for part in parts)

def is_code_file(filename: str) -> bool:
    ext = Path(filename).suffix.lower()
    return ext in SUPPORTED_CODE_EXTENSIONS

def count_lines(text: str) -> int:
    return len(text.splitlines())

def build_file_tree(file_paths: list[str]) -> dict:
    """Build a nested dict representing the file tree."""
    tree: dict = {}
    for path in sorted(file_paths):
        parts = Path(path).parts
        node = tree
        for part in parts[:-1]:
            node = node.setdefault(part, {})
        node[parts[-1]] = None
    return tree

def truncate_content(content: str, max_chars: int = 3000) -> str:
    if len(content) <= max_chars:
        return content
    half = max_chars // 2
    return content[:half] + "\n\n... [truncated] ...\n\n" + content[-half:]
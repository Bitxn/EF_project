import os
import zipfile
import tarfile
import shutil
import chardet
from pathlib import Path
from typing import Dict, List, Tuple, Optional
from app.core.constants import (
    SUPPORTED_CODE_EXTENSIONS, ARCHIVE_EXTENSIONS,
    BINARY_EXTENSIONS, IGNORE_DIRS, MAX_FILE_SIZE_BYTES, MAX_TOTAL_CHARS
)
from app.utils import get_language, should_ignore, is_code_file, count_lines, build_file_tree

class ParsedCodebase:
    def __init__(self):
        self.files: Dict[str, dict] = {}       # path -> {content, language, lines, size}
        self.total_chars: int = 0
        self.languages: set = set()
        self.errors: List[str] = []

    def add_file(self, rel_path: str, content: str, language: str):
        lines = count_lines(content)
        self.files[rel_path] = {
            "content": content,
            "language": language,
            "lines": lines,
            "size": len(content.encode()),
        }
        self.total_chars += len(content)
        self.languages.add(language)

    @property
    def file_tree(self) -> dict:
        return build_file_tree(list(self.files.keys()))

    @property
    def total_lines(self) -> int:
        return sum(f["lines"] for f in self.files.values())

    def to_context_string(self, max_chars: int = MAX_TOTAL_CHARS) -> str:
        """Produce a single string with all code for LLM context."""
        parts = []
        chars_used = 0
        for path, info in sorted(self.files.items()):
            header = f"\n\n{'='*60}\nFILE: {path} [{info['language']}]\n{'='*60}\n"
            snippet = info["content"]
            # per-file truncation
            if len(snippet) > 8000:
                snippet = snippet[:4000] + "\n\n...[truncated]...\n\n" + snippet[-2000:]
            chunk = header + snippet
            if chars_used + len(chunk) > max_chars:
                parts.append("\n\n[Additional files omitted due to context limit]")
                break
            parts.append(chunk)
            chars_used += len(chunk)
        return "".join(parts)


def _read_text(data: bytes) -> Optional[str]:
    """Try to decode bytes as text, detect encoding."""
    detected = chardet.detect(data)
    enc = detected.get("encoding") or "utf-8"
    try:
        return data.decode(enc, errors="replace")
    except Exception:
        return None


def _extract_archive(archive_path: str, dest_dir: str) -> None:
    """Extract zip / tar / apk (which is a zip) to dest_dir."""
    name = archive_path.lower()
    if name.endswith(".zip") or name.endswith(".apk") or name.endswith(".ipa"):
        with zipfile.ZipFile(archive_path, "r") as zf:
            zf.extractall(dest_dir)
    elif name.endswith((".tar.gz", ".tgz", ".tar.bz2", ".tar")):
        with tarfile.open(archive_path, "r:*") as tf:
            tf.extractall(dest_dir)
    else:
        try:
            import py7zr
            with py7zr.SevenZipFile(archive_path, mode="r") as z:
                z.extractall(dest_dir)
        except Exception:
            pass


def parse_directory(root_dir: str) -> ParsedCodebase:
    """Walk a directory and parse all code files."""
    codebase = ParsedCodebase()

    for dirpath, dirnames, filenames in os.walk(root_dir):
        # prune ignored directories in-place
        dirnames[:] = [d for d in dirnames if d not in IGNORE_DIRS]

        for fname in filenames:
            full_path = os.path.join(dirpath, fname)
            rel_path = os.path.relpath(full_path, root_dir)

            if should_ignore(rel_path):
                continue

            ext = Path(fname).suffix.lower()

            # Handle nested archives (e.g. .apk inside folder)
            if ext in ARCHIVE_EXTENSIONS or ext in {".apk", ".ipa"}:
                sub_dir = full_path + "_extracted"
                os.makedirs(sub_dir, exist_ok=True)
                try:
                    _extract_archive(full_path, sub_dir)
                    sub = parse_directory(sub_dir)
                    for sub_path, info in sub.files.items():
                        merged_path = os.path.join(rel_path + "_contents", sub_path)
                        codebase.add_file(merged_path, info["content"], info["language"])
                    codebase.errors.extend(sub.errors)
                except Exception as e:
                    codebase.errors.append(f"Archive error {rel_path}: {e}")
                finally:
                    shutil.rmtree(sub_dir, ignore_errors=True)
                continue

            if ext in BINARY_EXTENSIONS:
                continue

            if not is_code_file(fname):
                continue

            try:
                fsize = os.path.getsize(full_path)
                if fsize > MAX_FILE_SIZE_BYTES:
                    codebase.errors.append(f"Skipped (too large): {rel_path}")
                    continue

                with open(full_path, "rb") as f:
                    raw = f.read()

                text = _read_text(raw)
                if text is None:
                    continue

                lang = get_language(ext)
                codebase.add_file(rel_path, text, lang)

            except Exception as e:
                codebase.errors.append(f"Error reading {rel_path}: {e}")

    return codebase


def parse_uploaded_files(
    file_paths: List[Tuple[str, str]]  # [(original_name, tmp_path), ...]
) -> ParsedCodebase:
    """
    Parse a flat list of uploaded files.
    Handles individual files and archives.
    """
    import tempfile
    codebase = ParsedCodebase()
    tmp_root = tempfile.mkdtemp()

    try:
        for original_name, tmp_path in file_paths:
            ext = Path(original_name).suffix.lower()

            if ext in ARCHIVE_EXTENSIONS or ext in {".apk", ".ipa"}:
                sub_dir = os.path.join(tmp_root, original_name + "_extracted")
                os.makedirs(sub_dir, exist_ok=True)
                try:
                    _extract_archive(tmp_path, sub_dir)
                    sub = parse_directory(sub_dir)
                    for sp, info in sub.files.items():
                        codebase.add_file(sp, info["content"], info["language"])
                    codebase.errors.extend(sub.errors)
                except Exception as e:
                    codebase.errors.append(f"Archive error {original_name}: {e}")
                continue

            if not is_code_file(original_name):
                continue

            try:
                with open(tmp_path, "rb") as f:
                    raw = f.read()
                text = _read_text(raw)
                if text:
                    codebase.add_file(original_name, text, get_language(ext))
            except Exception as e:
                codebase.errors.append(f"Error reading {original_name}: {e}")

    finally:
        shutil.rmtree(tmp_root, ignore_errors=True)

    return codebase
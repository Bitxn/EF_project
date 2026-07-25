SUPPORTED_CODE_EXTENSIONS = {
    # Python
    ".py", ".pyw", ".pyi",
    # JavaScript / TypeScript
    ".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs",
    # Web
    ".html", ".htm", ".css", ".scss", ".sass", ".less",
    # Java / Kotlin / Android
    ".java", ".kt", ".kts", ".gradle",
    # C / C++ / C#
    ".c", ".cpp", ".cc", ".cxx", ".h", ".hpp", ".cs",
    # Go
    ".go",
    # Rust
    ".rs",
    # Ruby
    ".rb",
    # PHP
    ".php",
    # Swift / Obj-C
    ".swift", ".m",
    # Shell
    ".sh", ".bash", ".zsh", ".fish",
    # Config / Data
    ".json", ".yaml", ".yml", ".toml", ".xml", ".env",
    ".ini", ".cfg", ".conf",
    # Docs
    ".md", ".txt", ".rst",
    # SQL
    ".sql",
    # Dart / Flutter
    ".dart",
    # Lua
    ".lua",
    # R
    ".r", ".R",
}

ARCHIVE_EXTENSIONS = {".zip", ".tar", ".gz", ".tgz", ".bz2", ".7z", ".rar"}

BINARY_EXTENSIONS = {
    ".apk", ".ipa", ".exe", ".dll", ".so", ".dylib",
    ".png", ".jpg", ".jpeg", ".gif", ".svg", ".ico",
    ".mp4", ".mp3", ".pdf", ".bin", ".wasm",
}

MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024   # 2 MB per individual file
MAX_TOTAL_CHARS     = 800_000           # ~200k tokens context cap

IGNORE_DIRS = {
    "node_modules", ".git", "__pycache__", ".pytest_cache",
    "venv", ".venv", "env", "dist", "build", ".next",
    ".nuxt", "coverage", ".idea", ".vscode", "target",
    "vendor", "Pods",
}
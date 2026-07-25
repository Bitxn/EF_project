# CodeContext AI 🧠

> Upload any codebase → get an AI chatbot, PDF documentation, and video walkthrough in minutes.

Built for teams where developers leave and new ones need to understand a codebase fast.

---

## Features

| Feature | Status |
|---|---|
| 🔐 AES-256 file encryption at rest | ✅ |
| 📁 Parse Python, JS, TS, Java, Go, Rust, Kotlin, C#, Swift, Dart… (40+ langs) | ✅ |
| 📦 ZIP / TAR / APK / IPA archive extraction | ✅ |
| 🤖 AI analysis via Gemini 1.5 Flash (free) | ✅ |
| 💬 Codebase chatbot with conversation history | ✅ |
| 📄 PDF documentation generator | ✅ |
| 🌲 Interactive file tree explorer | ✅ |
| 🎥 Video walkthrough generator | 🔜 Phase 2 |

---

## Quick Start

### 1. Get a Free Gemini API Key

Go to [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey) and create a free API key.

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
pip install pydantic-settings  # if not included

# Configure environment
cp .env .env.local
# Edit .env and add your Gemini API key:
#   GEMINI_API_KEY=your_key_here
#   ENCRYPTION_KEY=any_random_32_char_string

# Start backend
uvicorn app.main:app --reload --port 8000
```

Backend runs at: http://localhost:8000  
API docs at: http://localhost:8000/docs

### 3. Frontend Setup

```bash
cd frontend

npm install
npm run dev
```

Frontend runs at: http://localhost:5173

---

## How It Works

### Upload Flow
1. User uploads files (individual or archive)
2. Files are parsed in-memory, extracting all readable code
3. Code is immediately **encrypted with AES-256 Fernet** and stored as `.enc` files
4. A session is created with the decrypted context in memory (RAM only)
5. Sessions expire after 24 hours

### Analysis Flow
1. All code is concatenated into a context string (up to ~800k chars)
2. Sent to **Gemini 1.5 Flash** with a structured analysis prompt
3. Returns: summary, architecture, key components, tech stack, entry points, patterns, onboarding guide
4. Results are cached per session

### Chat Flow
1. User asks a question
2. Full codebase context + conversation history sent to Gemini
3. Answer returned with relevant file references

### PDF Flow
1. Gemini generates rich markdown documentation
2. ReportLab converts to a professionally formatted PDF
3. Includes: cover page, tech stack badges, component table, full documentation

---

## Architecture

```
┌─────────────────────────────────────────────┐
│                  Frontend                    │
│  React + Vite                               │
│  Home (upload) → Dashboard (analyze/chat)   │
└─────────────────────┬───────────────────────┘
                      │ HTTP / REST
┌─────────────────────▼───────────────────────┐
│                  Backend                     │
│  FastAPI                                     │
│  ┌──────────┐ ┌──────────┐ ┌─────────────┐ │
│  │ /upload  │ │ /analyze │ │ /chat       │ │
│  └──────────┘ └──────────┘ └─────────────┘ │
│  ┌──────────────────────────────────────┐   │
│  │  Services                            │   │
│  │  parser → security → gemini_service  │   │
│  │  embedding (session store)           │   │
│  │  pdf_generator                       │   │
│  └──────────────────────────────────────┘   │
└─────────────────────────────────────────────┘
                      │
              ┌───────▼────────┐
              │  Gemini 1.5    │
              │  Flash API     │
              └────────────────┘
```

---

## Supported File Types

**Languages:** Python, JavaScript, TypeScript, Java, Kotlin, Go, Rust, Ruby, PHP, C, C++, C#, Swift, Objective-C, Dart, Lua, R, Shell, SQL, HTML, CSS, SCSS

**Config:** JSON, YAML, TOML, XML, ENV, INI

**Archives:** ZIP, TAR.GZ, TGZ, 7Z, APK (Android), IPA (iOS)

**Auto-ignored:** node_modules, .git, __pycache__, venv, dist, build, .next

---

## Security Model

- Files are encrypted immediately on upload using **Fernet (AES-128-CBC + HMAC-SHA256)**
- The encryption key is derived via **PBKDF2-SHA256** from your `ENCRYPTION_KEY` env var
- Encrypted files are stored as `.enc` binary blobs — unreadable without the key
- In-memory session context is cleared after 24 hours
- We never log or persist plain code to disk

---

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `GEMINI_API_KEY` | Your Google Gemini API key | required |
| `ENCRYPTION_KEY` | Key used to derive AES encryption key | required |
| `UPLOAD_DIR` | Directory for encrypted session files | `./uploads` |
| `MAX_FILE_SIZE_MB` | Max individual file size | `100` |
| `ALLOWED_ORIGINS` | CORS allowed origins | `http://localhost:5173` |

---

## Phase 2 Roadmap

- [ ] **Video generation**: Slide script → TTS narration → ffmpeg video
- [ ] **Redis session store**: Replace in-memory store for multi-instance deployments
- [ ] **GitHub/GitLab integration**: Analyze repos directly via URL
- [ ] **Embeddings + vector search**: Smarter file retrieval for chat
- [ ] **Export to Confluence/Notion**
- [ ] **Team workspaces**: Share sessions with teammates

---

## License

MIT
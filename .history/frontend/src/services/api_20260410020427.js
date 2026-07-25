import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 120000, // 2 min for large codebases
})

// ── Upload ────────────────────────────────────────────────────────
export const uploadFiles = async (files, onProgress) => {
  const form = new FormData()
  for (const file of files) {
    form.append('files', file)
  }
  const res = await api.post('/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => {
      if (onProgress && e.total) {
        onProgress(Math.round((e.loaded / e.total) * 100))
      }
    },
  })
  return res.data
}

// ── Session ───────────────────────────────────────────────────────
export const getSessionStatus = async (sessionId) => {
  const res = await api.get(`/session/${sessionId}/status`)
  return res.data
}

// ── Analyze ───────────────────────────────────────────────────────
export const analyzeCodebase = async (sessionId) => {
  const res = await api.post('/analyze', { session_id: sessionId })
  return res.data
}

// ── PDF ───────────────────────────────────────────────────────────
export const generatePDF = async (sessionId) => {
  const res = await api.post('/generate-pdf', { session_id: sessionId })
  return res.data
}

export const downloadPDFUrl = (sessionId) => `/api/download-pdf/${sessionId}`

// ── Chat ──────────────────────────────────────────────────────────
export const sendChatMessage = async (sessionId, message) => {
  const res = await api.post('/chat', { session_id: sessionId, message })
  return res.data
}

export const getChatHistory = async (sessionId) => {
  const res = await api.get(`/chat/history/${sessionId}`)
  return res.data
}

export const clearChatHistory = async (sessionId) => {
  const res = await api.delete(`/chat/history/${sessionId}`)
  return res.data
}

export default api
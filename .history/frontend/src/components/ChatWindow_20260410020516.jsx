import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, FileCode, Trash2, Loader } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import { sendChatMessage, clearChatHistory } from '../services/api'

export default function ChatWindow({ sessionId }) {
  const [messages, setMessages]   = useState([{
    role: 'assistant',
    content: "👋 Hi! I've analyzed your codebase. Ask me anything — architecture decisions, how a specific feature works, where to find certain logic, how to add new functionality, or where to start as a new developer.",
    relevant_files: [],
  }])
  const [input, setInput]         = useState('')
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState('')
  const bottomRef = useRef()
  const inputRef  = useRef()

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async () => {
    if (!input.trim() || loading) return
    const userMsg = input.trim()
    setInput('')
    setError('')
    setMessages(prev => [...prev, { role: 'user', content: userMsg, relevant_files: [] }])
    setLoading(true)

    try {
      const res = await sendChatMessage(sessionId, userMsg)
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: res.answer,
        relevant_files: res.relevant_files || [],
      }])
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to get response')
    } finally {
      setLoading(false)
      inputRef.current?.focus()
    }
  }

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() }
  }

  const handleClear = async () => {
    try {
      await clearChatHistory(sessionId)
      setMessages([{
        role: 'assistant',
        content: "Chat cleared! Ask me anything about your codebase.",
        relevant_files: [],
      }])
    } catch {}
  }

  const SUGGESTIONS = [
    "What does this codebase do?",
    "How is the project structured?",
    "What are the main entry points?",
    "How do I set up this project locally?",
    "What design patterns are used?",
    "What should I read first as a new developer?",
  ]

  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      height: '100%', minHeight: 0,
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 18px',
        borderBottom: '1px solid var(--border-subtle)',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--primary), var(--emerald))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Bot size={16} color="white" />
          </div>
          <div>
            <p style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: 14 }}>Codebase Assistant</p>
            <p style={{ fontSize: 11, color: 'var(--emerald)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--emerald)', display: 'inline-block' }} />
              Online · Powered by Gemini
            </p>
          </div>
        </div>
        <button className="btn btn-ghost" onClick={handleClear} style={{ padding: '6px 10px' }}>
          <Trash2 size={14} />
        </button>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '18px', display: 'flex', flexDirection: 'column', gap: 16 }}>

        {/* Suggestion chips — show only on first load */}
        {messages.length === 1 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {SUGGESTIONS.map(s => (
              <button key={s} onClick={() => { setInput(s); inputRef.current?.focus() }}
                style={{
                  padding: '6px 12px', fontSize: 11, borderRadius: 100,
                  background: 'rgba(99,102,241,0.08)',
                  border: '1px solid rgba(99,102,241,0.2)',
                  color: 'var(--text-muted)', cursor: 'pointer',
                  transition: 'all 0.15s',
                  fontFamily: 'var(--font-body)',
                }}
                onMouseEnter={e => { e.target.style.color = 'var(--primary)'; e.target.style.borderColor = 'var(--primary)' }}
                onMouseLeave={e => { e.target.style.color = 'var(--text-muted)'; e.target.style.borderColor = 'rgba(99,102,241,0.2)' }}
              >{s}</button>
            ))}
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className="fade-in" style={{
            display: 'flex', gap: 12,
            flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
            alignItems: 'flex-start',
          }}>
            {/* Avatar */}
            <div style={{
              width: 30, height: 30, borderRadius: '50%', flexShrink: 0,
              background: msg.role === 'user'
                ? 'rgba(99,102,241,0.2)'
                : 'linear-gradient(135deg, var(--primary), var(--emerald))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '1px solid var(--border-subtle)',
            }}>
              {msg.role === 'user'
                ? <User size={14} color="var(--primary)" />
                : <Bot size={14} color="white" />}
            </div>

            {/* Bubble */}
            <div style={{ maxWidth: '80%', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{
                padding: '12px 16px',
                borderRadius: msg.role === 'user' ? '16px 4px 16px 16px' : '4px 16px 16px 16px',
                background: msg.role === 'user'
                  ? 'rgba(99,102,241,0.15)'
                  : 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                fontSize: 13.5,
                lineHeight: 1.65,
              }}>
                {msg.role === 'assistant' ? (
                  <div className="md-content">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                ) : (
                  <p style={{ color: 'var(--text)', margin: 0 }}>{msg.content}</p>
                )}
              </div>

              {/* Relevant files */}
              {msg.relevant_files?.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {msg.relevant_files.map(f => (
                    <span key={f} style={{
                      display: 'flex', alignItems: 'center', gap: 4,
                      padding: '2px 8px', borderRadius: 4,
                      background: 'rgba(16,185,129,0.08)',
                      border: '1px solid rgba(16,185,129,0.2)',
                      fontSize: 10, color: 'var(--emerald)',
                      fontFamily: 'var(--font-mono)',
                    }}>
                      <FileCode size={10} />{f}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <div style={{
              width: 30, height: 30, borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--primary), var(--emerald))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}>
              <Bot size={14} color="white" />
            </div>
            <div style={{
              padding: '14px 18px',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '4px 16px 16px 16px',
              display: 'flex', gap: 5, alignItems: 'center',
            }}>
              {[0,1,2].map(n => (
                <span key={n} style={{
                  width: 7, height: 7, borderRadius: '50%',
                  background: 'var(--primary)',
                  animation: `bounce 1s ease ${n * 0.15}s infinite`,
                  display: 'inline-block',
                  animationName: 'typingDot',
                }} />
              ))}
              <style>{`
                @keyframes typingDot {
                  0%,60%,100% { transform: translateY(0); opacity:0.4 }
                  30% { transform: translateY(-5px); opacity:1 }
                }
              `}</style>
            </div>
          </div>
        )}

        {error && (
          <p style={{ fontSize: 12, color: 'var(--rose)', textAlign: 'center', padding: '8px' }}>
            ⚠ {error}
          </p>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{
        padding: '14px 18px',
        borderTop: '1px solid var(--border-subtle)',
        display: 'flex', gap: 10, alignItems: 'flex-end',
        flexShrink: 0,
      }}>
        <textarea
          ref={inputRef}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Ask anything about the codebase..."
          rows={1}
          style={{
            flex: 1, resize: 'none',
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 10,
            padding: '10px 14px',
            color: 'var(--text)',
            fontSize: 13.5,
            lineHeight: 1.5,
            maxHeight: 120,
            transition: 'border-color 0.2s',
          }}
          onFocus={e => e.target.style.borderColor = 'var(--primary)'}
          onBlur={e  => e.target.style.borderColor = 'var(--border)'}
        />
        <button
          className="btn btn-primary"
          onClick={send}
          disabled={!input.trim() || loading}
          style={{ padding: '10px', flexShrink: 0 }}
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  )
}
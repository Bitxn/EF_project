import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Code2, FileText, MessageSquare, Video, Shield, Zap, ArrowRight, ChevronRight, Lock, Eye, EyeOff } from 'lucide-react'
import FileUpload from '../components/FileUpload'

const FEATURES = [
  { icon: <MessageSquare size={20} />, color: '#6366F1', title: 'AI Chatbot', desc: 'Ask anything about the code — architecture, data flow, how to add features, where to find logic.' },
  { icon: <FileText size={20} />, color: '#10B981', title: 'PDF Documentation', desc: 'Professional, beautifully formatted docs ready to share with your team or store in Confluence.' },
  { icon: <Video size={20} />, color: '#F59E0B', title: 'Video Walkthrough', desc: 'Auto-generated video explainer narrating the codebase — perfect for async onboarding.' },
  { icon: <Shield size={20} />, color: '#F43F5E', title: 'End-to-End Encrypted', desc: 'Your code is encrypted with AES-256 on upload. We never see your source code.' },
]

const HOW = [
  { n: '01', title: 'Upload Your Codebase', desc: 'Drop any files — .py, .js, .java, .zip, .apk, or a full folder. Any language.' },
  { n: '02', title: 'AI Analyzes Everything', desc: 'Gemini reads every file, maps dependencies, traces data flow, and understands architecture.' },
  { n: '03', title: 'Get Full Context', desc: 'Download PDF docs, chat with your codebase, and share a video walkthrough with your team.' },
]

export default function Home() {
  const [uploadResult, setUploadResult] = useState(null)
  const navigate = useNavigate()

  const handleUploadSuccess = (result) => {
    setUploadResult(result)
    // Auto-redirect to dashboard after 1.5s
    setTimeout(() => navigate(`/dashboard?session=${result.session_id}`, { state: result }), 1500)
  }

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px 80px' }}>

      {/* Hero */}
      <div style={{ textAlign: 'center', padding: '72px 0 56px' }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          padding: '6px 16px',
          background: 'rgba(99,102,241,0.1)',
          border: '1px solid rgba(99,102,241,0.25)',
          borderRadius: 100,
          marginBottom: 24,
        }}>
          <Zap size={13} color="var(--primary)" />
          <span style={{ fontSize: 12, color: 'var(--primary)', fontFamily: 'var(--font-mono)' }}>
            Powered by Gemini 1.5 Flash · Free tier
          </span>
        </div>

        <h1 style={{
          fontFamily: 'var(--font-sans)',
          fontWeight: 800,
          fontSize: 'clamp(36px, 6vw, 64px)',
          lineHeight: 1.1,
          marginBottom: 20,
          letterSpacing: '-0.03em',
        }}>
          Understand any codebase
          <br />
          <span style={{
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--emerald) 100%)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>
            in minutes, not weeks.
          </span>
        </h1>

        <p style={{
          maxWidth: 560, margin: '0 auto 40px',
          color: 'var(--text-muted)', fontSize: 17, lineHeight: 1.7,
        }}>
          Upload any codebase and get an AI-powered chatbot, PDF documentation, and video 
          walkthrough — so new developers get up to speed instantly.
        </p>

        {/* CTA anchors */}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginBottom: 56 }}>
          <a href="#upload" className="btn btn-primary" style={{ padding: '13px 28px', fontSize: 15 }}>
            <Code2 size={16} /> Analyze Codebase
          </a>
          <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer"
            className="btn btn-outline" style={{ padding: '13px 22px', fontSize: 15 }}>
            Get Free Gemini Key <ArrowRight size={14} />
          </a>
        </div>

        {/* Social proof strip */}
        <div style={{ display: 'flex', gap: 32, justifyContent: 'center', flexWrap: 'wrap' }}>
          {[['40+', 'Languages Supported'], ['AES-256', 'Encryption'], ['Gemini Flash', 'Free Tier'], ['< 2 min', 'Full Analysis']].map(([val, label]) => (
            <div key={label} style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: 20, color: 'var(--primary)' }}>{val}</div>
              <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* How it works */}
      <div style={{ marginBottom: 72 }}>
        <p style={{ textAlign: 'center', fontSize: 11, color: 'var(--text-dim)', textTransform: 'uppercase',
          letterSpacing: '0.12em', marginBottom: 40, fontFamily: 'var(--font-mono)' }}>
          How it works
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
          {HOW.map(({ n, title, desc }) => (
            <div key={n} className="card" style={{ position: 'relative', overflow: 'hidden' }}>
              <div style={{
                position: 'absolute', top: -10, right: -10,
                fontFamily: 'var(--font-sans)', fontWeight: 800,
                fontSize: 72, color: 'rgba(99,102,241,0.07)', lineHeight: 1,
                userSelect: 'none',
              }}>{n}</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--primary)',
                marginBottom: 8, opacity: 0.7 }}>{n}</div>
              <h3 style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: 16,
                marginBottom: 8 }}>{title}</h3>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6 }}>{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Upload section */}
      <div id="upload" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32,
        '@media(max-width:768px)': { gridTemplateColumns: '1fr' } }}>

        {/* Left: uploader */}
        <div>
          <h2 style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: 22, marginBottom: 6 }}>
            Upload your codebase
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 20 }}>
            Files are encrypted immediately on upload. Sessions expire in 24h.
          </p>

          {uploadResult ? (
            <div className="card" style={{ textAlign: 'center', padding: 32 }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>✅</div>
              <h3 style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: 18, marginBottom: 6 }}>
                Processed successfully!
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 16 }}>
                {uploadResult.files_processed} files · {uploadResult.languages?.join(', ')}
              </p>
              <p style={{ fontSize: 12, color: 'var(--text-dim)' }}>Redirecting to dashboard...</p>
            </div>
          ) : (
            <FileUpload onUploadSuccess={handleUploadSuccess} />
          )}
        </div>

        {/* Right: features */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {FEATURES.map(({ icon, color, title, desc }) => (
            <div key={title} className="card" style={{ padding: '16px 18px', display: 'flex', gap: 14, alignItems: 'flex-start' }}>
              <div style={{
                width: 38, height: 38, borderRadius: 10, flexShrink: 0,
                background: color + '18',
                border: '1px solid ' + color + '33',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color,
              }}>
                {icon}
              </div>
              <div>
                <h4 style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: 14, marginBottom: 3 }}>{title}</h4>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
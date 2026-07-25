import { useState, useEffect } from 'react'
import { useSearchParams, useLocation, useNavigate } from 'react-router-dom'
import {
  Loader, FileText, Download, CheckCircle, AlertCircle,
  Zap, Layers, GitBranch, Package, Terminal, BookOpen, ChevronRight,
  RefreshCw
} from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import CodeViewer from '../components/CodeViewer'
import ChatWindow from '../components/ChatWindow'
import { analyzeCodebase, generatePDF, downloadPDFUrl } from '../services/api'

const TAB = { OVERVIEW: 'overview', FILES: 'files', CHAT: 'chat' }

export default function Dashboard() {
  const [params]   = useSearchParams()
  const location   = useLocation()
  const navigate   = useNavigate()
  const sessionId  = params.get('session')
  const uploadMeta = location.state  // from Home redirect

  const [tab,        setTab]        = useState(TAB.OVERVIEW)
  const [analysis,   setAnalysis]   = useState(null)
  const [analyzing,  setAnalyzing]  = useState(false)
  const [analyzeErr, setAnalyzeErr] = useState('')
  const [pdfStatus,  setPdfStatus]  = useState('idle') // idle | loading | done | error
  const [pdfUrl,     setPdfUrl]     = useState('')
  const [apiKey,     setApiKey]     = useState('')
  const [keyPrompt,  setKeyPrompt]  = useState(false)

  useEffect(() => {
    if (!sessionId) { navigate('/'); return }
    const stored = localStorage.getItem('gemini_key')
    if (stored) setApiKey(stored)
  }, [sessionId])

  const runAnalysis = async () => {
    setAnalyzing(true)
    setAnalyzeErr('')
    try {
      const res = await analyzeCodebase(sessionId)
      setAnalysis(res)
    } catch (err) {
      const msg = err.response?.data?.detail || 'Analysis failed'
      if (msg.includes('API key')) setKeyPrompt(true)
      setAnalyzeErr(msg)
    } finally {
      setAnalyzing(false)
    }
  }

  const runPDF = async () => {
    setPdfStatus('loading')
    try {
      const res = await generatePDF(sessionId)
      setPdfUrl(downloadPDFUrl(sessionId))
      setPdfStatus('done')
    } catch (err) {
      setPdfStatus('error')
    }
  }

  if (!sessionId) return null

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 60px)', overflow: 'hidden' }}>

      {/* Top bar */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 24px',
        borderBottom: '1px solid var(--border-subtle)',
        background: 'var(--bg-card)',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 11, color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
            Session
          </span>
          <code style={{
            fontSize: 11, color: 'var(--primary)',
            background: 'rgba(99,102,241,0.1)',
            padding: '3px 8px', borderRadius: 4,
            fontFamily: 'var(--font-mono)',
          }}>{sessionId.slice(0, 16)}…</code>

          {uploadMeta && (
            <>
              <span className="tag tag-emerald">{uploadMeta.files_processed} files</span>
              <span className="tag tag-primary">{uploadMeta.total_lines?.toLocaleString()} lines</span>
              {uploadMeta.languages?.slice(0, 3).map(l => (
                <span key={l} className="tag tag-amber">{l}</span>
              ))}
            </>
          )}
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-outline"
            onClick={runAnalysis}
            disabled={analyzing}
            style={{ fontSize: 12, padding: '7px 14px' }}>
            {analyzing
              ? <><div className="spinner" style={{ width: 12, height: 12 }} /> Analyzing…</>
              : <><Zap size={13} /> {analysis ? 'Re-analyze' : 'Analyze'}</>}
          </button>

          <button className="btn btn-primary"
            onClick={runPDF}
            disabled={!analysis || pdfStatus === 'loading'}
            style={{ fontSize: 12, padding: '7px 14px' }}>
            {pdfStatus === 'loading'
              ? <><div className="spinner" style={{ width: 12, height: 12 }} /> Generating…</>
              : <><FileText size={13} /> Generate PDF</>}
          </button>

          {pdfStatus === 'done' && pdfUrl && (
            <a href={pdfUrl} target="_blank" rel="noreferrer"
              className="btn btn-outline"
              style={{ fontSize: 12, padding: '7px 14px', color: 'var(--emerald)', borderColor: 'var(--emerald)' }}>
              <Download size={13} /> Download PDF
            </a>
          )}
        </div>
      </div>

      {/* API key prompt */}
      {keyPrompt && (
        <div style={{
          margin: '0 24px',
          marginTop: 12,
          padding: '12px 16px',
          background: 'rgba(245,158,11,0.08)',
          border: '1px solid rgba(245,158,11,0.25)',
          borderRadius: 'var(--radius)',
          display: 'flex', gap: 10, alignItems: 'center',
          flexShrink: 0,
        }}>
          <AlertCircle size={15} color="var(--amber)" />
          <p style={{ fontSize: 12, color: 'var(--amber)', flex: 1 }}>
            Gemini API key not configured. Add it to your backend <code>.env</code> as{' '}
            <code>GEMINI_API_KEY=…</code>
            {' '}— get a free key at{' '}
            <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer">
              aistudio.google.com
            </a>
          </p>
        </div>
      )}

      {/* Tabs */}
      <div style={{
        display: 'flex', gap: 0,
        borderBottom: '1px solid var(--border-subtle)',
        padding: '0 24px',
        flexShrink: 0,
        background: 'var(--bg)',
      }}>
        {[
          [TAB.OVERVIEW, 'Overview', <Layers size={13} />],
          [TAB.FILES,    'File Explorer', <GitBranch size={13} />],
          [TAB.CHAT,     'Chat', <Terminal size={13} />],
        ].map(([id, label, icon]) => (
          <button key={id} onClick={() => setTab(id)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '10px 16px',
              fontSize: 13, fontWeight: 500,
              background: 'transparent',
              color: tab === id ? 'var(--primary)' : 'var(--text-muted)',
              borderBottom: tab === id ? '2px solid var(--primary)' : '2px solid transparent',
              transition: 'all 0.15s',
              marginBottom: -1,
            }}>
            {icon}{label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex' }}>

        {tab === TAB.OVERVIEW && (
          <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>

            {!analysis && !analyzing && (
              <div style={{ textAlign: 'center', padding: '60px 24px' }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
                <h2 style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: 22, marginBottom: 8 }}>
                  Ready to analyze
                </h2>
                <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 24, maxWidth: 400, margin: '0 auto 24px' }}>
                  Click <strong>Analyze</strong> to run AI analysis on your codebase.
                  Make sure your Gemini API key is set in the backend <code>.env</code>.
                </p>
                <button className="btn btn-primary" onClick={runAnalysis} style={{ padding: '12px 28px' }}>
                  <Zap size={15} /> Run Analysis
                </button>
              </div>
            )}

            {analyzing && (
              <div style={{ textAlign: 'center', padding: '60px 24px' }}>
                <div className="spinner" style={{ width: 40, height: 40, margin: '0 auto 16px' }} />
                <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
                  Gemini is reading your codebase… this may take 30-60 seconds for large projects.
                </p>
              </div>
            )}

            {analyzeErr && (
              <div style={{
                padding: '14px 18px',
                background: 'rgba(244,63,94,0.08)',
                border: '1px solid rgba(244,63,94,0.25)',
                borderRadius: 'var(--radius)',
                marginBottom: 20,
                display: 'flex', gap: 10, alignItems: 'flex-start',
              }}>
                <AlertCircle size={15} color="var(--rose)" style={{ flexShrink: 0, marginTop: 1 }} />
                <div>
                  <p style={{ fontSize: 13, color: 'var(--rose)', fontWeight: 600 }}>Analysis failed</p>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>{analyzeErr}</p>
                </div>
              </div>
            )}

            {analysis && <AnalysisView analysis={analysis} />}
          </div>
        )}

        {tab === TAB.FILES && (
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <CodeViewer
              fileTree={uploadMeta?.file_tree || {}}
              filesProcessed={uploadMeta?.files_processed}
              totalLines={uploadMeta?.total_lines}
              languages={uploadMeta?.languages}
            />
          </div>
        )}

        {tab === TAB.CHAT && (
          <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            {!analysis ? (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12 }}>
                <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Run analysis first to enable the chatbot.</p>
                <button className="btn btn-primary" onClick={() => { setTab(TAB.OVERVIEW); runAnalysis() }}>
                  <Zap size={14} /> Analyze Now
                </button>
              </div>
            ) : (
              <ChatWindow sessionId={sessionId} />
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function AnalysisView({ analysis }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 900 }} className="fade-in">

      {/* Summary */}
      <Section title="Project Summary" icon={<BookOpen size={16} />} color="var(--primary)">
        <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.8 }}>{analysis.summary}</p>
      </Section>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14 }}>
        {[
          { label: 'Architecture', value: analysis.architecture, color: 'var(--primary)' },
          { label: 'Entry Points', value: analysis.entry_points?.length || 0, color: 'var(--emerald)' },
          { label: 'Tech Stack', value: analysis.tech_stack?.length || 0, color: 'var(--amber)' },
          { label: 'Patterns', value: analysis.patterns?.length || 0, color: 'var(--rose)' },
        ].map(({ label, value, color }) => (
          <div key={label} className="card" style={{ padding: '16px', textAlign: 'center' }}>
            <div style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: 18, color, marginBottom: 4 }}>
              {value}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              {label}
            </div>
          </div>
        ))}
      </div>

      {/* Tech stack */}
      {analysis.tech_stack?.length > 0 && (
        <Section title="Tech Stack" icon={<Package size={16} />} color="var(--amber)">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {analysis.tech_stack.map(t => (
              <span key={t} className="tag tag-amber">{t}</span>
            ))}
          </div>
        </Section>
      )}

      {/* Key components */}
      {analysis.key_components?.length > 0 && (
        <Section title="Key Components" icon={<Layers size={16} />} color="var(--primary)">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {analysis.key_components.map((c, i) => (
              <div key={i} style={{
                display: 'flex', gap: 12, padding: '12px 14px',
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius)',
              }}>
                <div style={{ width: 6, borderRadius: 3, background: 'var(--primary)', flexShrink: 0 }} />
                <div>
                  <p style={{ fontWeight: 600, fontSize: 13, marginBottom: 3 }}>{c.name}</p>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{c.description}</p>
                  {c.file && (
                    <code style={{ fontSize: 10, color: 'var(--emerald)',
                      background: 'rgba(16,185,129,0.08)', padding: '1px 6px', borderRadius: 3, marginTop: 4, display: 'inline-block' }}>
                      {c.file}
                    </code>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Onboarding guide */}
      {analysis.onboarding_guide && (
        <Section title="New Developer Onboarding Guide" icon={<BookOpen size={16} />} color="var(--emerald)">
          <div className="md-content">
            <ReactMarkdown>{analysis.onboarding_guide}</ReactMarkdown>
          </div>
        </Section>
      )}

      {/* Patterns & dependencies */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {analysis.patterns?.length > 0 && (
          <Section title="Design Patterns" icon={<GitBranch size={15} />} color="var(--rose)">
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
              {analysis.patterns.map(p => (
                <li key={p} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-muted)' }}>
                  <ChevronRight size={12} color="var(--rose)" />{p}
                </li>
              ))}
            </ul>
          </Section>
        )}
        {analysis.dependencies?.length > 0 && (
          <Section title="Dependencies" icon={<Package size={15} />} color="var(--amber)">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {analysis.dependencies.map(d => (
                <span key={d} className="tag tag-amber" style={{ fontSize: 10 }}>{d}</span>
              ))}
            </div>
          </Section>
        )}
      </div>
    </div>
  )
}

function Section({ title, icon, color, children }) {
  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14, color }}>
        {icon}
        <h3 style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: 14 }}>{title}</h3>
      </div>
      {children}
    </div>
  )
}
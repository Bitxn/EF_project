import { useState, useRef, useCallback } from 'react'
import { Upload, FolderOpen, File, X, Shield, CheckCircle, AlertCircle, Loader } from 'lucide-react'
import { uploadFiles } from '../services/api'

const ACCEPTED = '.py,.js,.jsx,.ts,.tsx,.java,.kt,.go,.rs,.rb,.php,.c,.cpp,.cs,.swift,.html,.css,.scss,.json,.yaml,.yml,.toml,.xml,.sql,.sh,.md,.zip,.tar.gz,.tgz,.apk,.ipa,.dart,.lua,.r,.env'

export default function FileUpload({ onUploadSuccess }) {
  const [dragging, setDragging]       = useState(false)
  const [files, setFiles]             = useState([])
  const [uploading, setUploading]     = useState(false)
  const [progress, setProgress]       = useState(0)
  const [error, setError]             = useState('')
  const inputRef = useRef()

  const addFiles = useCallback((incoming) => {
    const arr = Array.from(incoming)
    setFiles(prev => {
      const names = new Set(prev.map(f => f.name))
      return [...prev, ...arr.filter(f => !names.has(f.name))]
    })
    setError('')
  }, [])

  const onDrop = useCallback((e) => {
    e.preventDefault()
    setDragging(false)
    addFiles(e.dataTransfer.files)
  }, [addFiles])

  const onDragOver  = (e) => { e.preventDefault(); setDragging(true) }
  const onDragLeave = ()  => setDragging(false)

  const removeFile = (name) => setFiles(prev => prev.filter(f => f.name !== name))

  const handleUpload = async () => {
    if (!files.length) return
    setUploading(true)
    setError('')
    setProgress(0)
    try {
      const result = await uploadFiles(files, setProgress)
      onUploadSuccess(result)
    } catch (err) {
      setError(err.response?.data?.detail || 'Upload failed. Is the backend running?')
    } finally {
      setUploading(false)
    }
  }

  const totalSize = files.reduce((s, f) => s + f.size, 0)
  const fmtSize = (b) => b > 1e6 ? `${(b/1e6).toFixed(1)} MB` : `${(b/1e3).toFixed(0)} KB`

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* Drop zone */}
      <div
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onClick={() => inputRef.current?.click()}
        style={{
          border: `2px dashed ${dragging ? 'var(--primary)' : 'var(--border)'}`,
          borderRadius: 'var(--radius-lg)',
          padding: '48px 24px',
          textAlign: 'center',
          cursor: 'pointer',
          background: dragging ? 'rgba(99,102,241,0.06)' : 'var(--bg-card)',
          transition: 'all 0.2s',
          boxShadow: dragging ? 'var(--shadow)' : 'none',
        }}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPTED}
          style={{ display: 'none' }}
          onChange={e => addFiles(e.target.files)}
        />

        <div style={{
          width: 64, height: 64, margin: '0 auto 16px',
          background: 'rgba(99,102,241,0.12)',
          borderRadius: '50%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          border: '1px solid rgba(99,102,241,0.25)',
        }}>
          <Upload size={28} color="var(--primary)" />
        </div>

        <p style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: 18, marginBottom: 6 }}>
          Drop your codebase here
        </p>
        <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 12 }}>
          Supports individual files, .zip archives, .apk, or full project folders
        </p>
        <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
          {['Python', 'JavaScript', 'TypeScript', 'Java', 'Go', 'Rust', 'ZIP/APK', '+ more'].map(l => (
            <span key={l} className="tag tag-primary">{l}</span>
          ))}
        </div>
      </div>

      {/* Security note */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '10px 14px',
        background: 'rgba(16,185,129,0.06)',
        border: '1px solid rgba(16,185,129,0.2)',
        borderRadius: 'var(--radius)',
      }}>
        <Shield size={16} color="var(--emerald)" />
        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          <strong style={{ color: 'var(--emerald)' }}>End-to-end encrypted.</strong>{' '}
          Your code is encrypted with AES-256 on arrival and never stored in plain text. 
          Sessions expire in 24 hours.
        </p>
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius)',
          overflow: 'hidden',
        }}>
          <div style={{
            padding: '10px 14px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              {files.length} file{files.length !== 1 ? 's' : ''} · {fmtSize(totalSize)}
            </span>
            <button className="btn btn-ghost" style={{ fontSize: 11, padding: '4px 8px' }}
              onClick={() => setFiles([])}>
              Clear all
            </button>
          </div>

          <div style={{ maxHeight: 200, overflowY: 'auto' }}>
            {files.map(f => (
              <div key={f.name} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '8px 14px',
                borderBottom: '1px solid var(--border-subtle)',
              }}>
                <File size={14} color="var(--primary)" style={{ flexShrink: 0 }} />
                <span style={{ flex: 1, fontSize: 12, color: 'var(--text)', fontFamily: 'var(--font-mono)',
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {f.name}
                </span>
                <span style={{ fontSize: 11, color: 'var(--text-dim)', flexShrink: 0 }}>{fmtSize(f.size)}</span>
                <button className="btn btn-ghost" style={{ padding: '2px', flexShrink: 0 }}
                  onClick={(e) => { e.stopPropagation(); removeFile(f.name) }}>
                  <X size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Progress */}
      {uploading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div className="spinner" style={{ width: 12, height: 12 }} />
              Uploading & parsing...
            </span>
            <span>{progress}%</span>
          </div>
          <div className="progress-bar">
            <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '10px 14px',
          background: 'rgba(244,63,94,0.08)',
          border: '1px solid rgba(244,63,94,0.25)',
          borderRadius: 'var(--radius)',
        }}>
          <AlertCircle size={15} color="var(--rose)" />
          <p style={{ fontSize: 12, color: 'var(--rose)' }}>{error}</p>
        </div>
      )}

      {/* Upload button */}
      <button
        className="btn btn-primary"
        onClick={handleUpload}
        disabled={!files.length || uploading}
        style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: 15 }}
      >
        {uploading ? (
          <><div className="spinner" style={{ width: 16, height: 16 }} /> Processing codebase...</>
        ) : (
          <><FolderOpen size={16} /> Analyze Codebase</>
        )}
      </button>
    </div>
  )
}
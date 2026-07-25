import { useState } from 'react'
import { ChevronRight, ChevronDown, Folder, FolderOpen, FileCode, FileText, File } from 'lucide-react'

const EXT_COLOR = {
  py:'#3B82F6', js:'#F59E0B', jsx:'#06B6D4', ts:'#3B82F6', tsx:'#06B6D4',
  java:'#EF4444', kt:'#7C3AED', go:'#10B981', rs:'#F97316', rb:'#DC2626',
  cs:'#6366F1', swift:'#F97316', md:'#94A3B8', html:'#F97316', css:'#818CF8',
  json:'#F59E0B', yaml:'#10B981', sql:'#EC4899', sh:'#84CC16', default:'#6B7280'
}
const getColor = (name) => EXT_COLOR[name?.split('.').pop()?.toLowerCase()] || EXT_COLOR.default

function TreeNode({ name, node, depth = 0 }) {
  const [open, setOpen] = useState(depth < 2)
  const isDir = node !== null && typeof node === 'object'

  if (!isDir) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', gap: 6,
        padding: '3px 8px 3px ' + (16 + depth * 14) + 'px',
        borderRadius: 4, cursor: 'default',
        transition: 'background 0.15s',
      }}
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
      >
        <FileCode size={13} color={getColor(name)} style={{ flexShrink: 0 }} />
        <span style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {name}
        </span>
      </div>
    )
  }

  const children = Object.entries(node)

  return (
    <div>
      <div
        style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '3px 8px 3px ' + (8 + depth * 14) + 'px',
          borderRadius: 4, cursor: 'pointer', userSelect: 'none',
        }}
        onClick={() => setOpen(o => !o)}
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
      >
        {open ? <ChevronDown size={12} color="var(--text-dim)" /> : <ChevronRight size={12} color="var(--text-dim)" />}
        {open ? <FolderOpen size={13} color="var(--amber)" /> : <Folder size={13} color="var(--amber)" />}
        <span style={{ fontSize: 12, color: 'var(--text)', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{name}</span>
        <span style={{ fontSize: 10, color: 'var(--text-dim)', marginLeft: 4 }}>{children.length}</span>
      </div>
      {open && (
        <div>
          {children.map(([k, v]) => <TreeNode key={k} name={k} node={v} depth={depth + 1} />)}
        </div>
      )}
    </div>
  )
}

export default function CodeViewer({ fileTree, filesProcessed, totalLines, languages }) {
  const entries = Object.entries(fileTree || {})

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      {/* Stats bar */}
      <div style={{
        display: 'flex', gap: 16, flexWrap: 'wrap',
        padding: '12px 14px',
        borderBottom: '1px solid var(--border-subtle)',
        flexShrink: 0,
      }}>
        {[
          ['Files', filesProcessed],
          ['Lines', totalLines?.toLocaleString()],
          ['Languages', languages?.length],
        ].map(([label, val]) => (
          <div key={label} style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <span style={{ fontSize: 18, fontFamily: 'var(--font-sans)', fontWeight: 700, color: 'var(--primary)' }}>{val}</span>
            <span style={{ fontSize: 10, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</span>
          </div>
        ))}
      </div>

      {/* Language tags */}
      {languages?.length > 0 && (
        <div style={{
          display: 'flex', flexWrap: 'wrap', gap: 4,
          padding: '10px 14px',
          borderBottom: '1px solid var(--border-subtle)',
          flexShrink: 0,
        }}>
          {languages.map(l => (
            <span key={l} className="tag tag-primary" style={{ fontSize: 10 }}>{l}</span>
          ))}
        </div>
      )}

      {/* File tree */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '8px 6px' }}>
        <p style={{ fontSize: 10, color: 'var(--text-dim)', textTransform: 'uppercase',
          letterSpacing: '0.1em', padding: '4px 10px 8px', fontFamily: 'var(--font-mono)' }}>
          File Explorer
        </p>
        {entries.length === 0
          ? <p style={{ fontSize: 12, color: 'var(--text-dim)', textAlign: 'center', padding: 20 }}>No files yet</p>
          : entries.map(([k, v]) => <TreeNode key={k} name={k} node={v} depth={0} />)
        }
      </div>
    </div>
  )
}
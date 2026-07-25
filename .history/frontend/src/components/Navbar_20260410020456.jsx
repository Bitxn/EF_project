import { Link, useLocation } from 'react-router-dom'
import { Code2, Github, Zap } from 'lucide-react'

export default function Navbar() {
  const { pathname } = useLocation()

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: 'rgba(8,11,20,0.85)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid var(--border-subtle)',
      padding: '0 24px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      height: '60px',
    }}>
      {/* Logo */}
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
        <div style={{
          width: 32, height: 32,
          background: 'linear-gradient(135deg, var(--primary), var(--emerald))',
          borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Code2 size={18} color="white" />
        </div>
        <span style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: 16, color: 'var(--text)' }}>
          CodeContext<span style={{ color: 'var(--primary)' }}> AI</span>
        </span>
      </Link>

      {/* Nav links */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        {[['/', 'Home'], ['/dashboard', 'Dashboard']].map(([href, label]) => (
          <Link key={href} to={href} style={{
            padding: '6px 14px',
            borderRadius: 8,
            fontSize: 13,
            fontWeight: 500,
            color: pathname === href ? 'var(--primary)' : 'var(--text-muted)',
            background: pathname === href ? 'rgba(99,102,241,0.1)' : 'transparent',
            textDecoration: 'none',
            transition: 'all 0.2s',
          }}>{label}</Link>
        ))}

        <a
          href="https://aistudio.google.com/app/apikey"
          target="_blank"
          rel="noreferrer"
          className="btn btn-outline"
          style={{ marginLeft: 8, padding: '6px 14px', fontSize: 13 }}
        >
          <Zap size={13} />
          Get Gemini Key
        </a>
      </div>
    </nav>
  )
}
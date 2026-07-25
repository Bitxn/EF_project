import { useSearchParams, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import ChatWindow from '../components/ChatWindow'
import { ArrowLeft } from 'lucide-react'

export default function ChatPage() {
  const [params]  = useSearchParams()
  const navigate  = useNavigate()
  const sessionId = params.get('session')

  useEffect(() => {
    if (!sessionId) navigate('/')
  }, [sessionId])

  if (!sessionId) return null

  return (
    <div style={{ height: 'calc(100vh - 60px)', display: 'flex', flexDirection: 'column' }}>
      <div style={{
        padding: '10px 20px',
        borderBottom: '1px solid var(--border-subtle)',
        flexShrink: 0,
      }}>
        <button className="btn btn-ghost"
          onClick={() => navigate(`/dashboard?session=${sessionId}`)}>
          <ArrowLeft size={14} /> Back to Dashboard
        </button>
      </div>
      <div style={{ flex: 1, overflow: 'hidden' }}>
        <ChatWindow sessionId={sessionId} />
      </div>
    </div>
  )
}
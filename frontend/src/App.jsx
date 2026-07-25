import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import ChatPage from './pages/ChatPage'
import './styles.css'

export default function App() {
  return (
    <BrowserRouter>
      <div style={{ minHeight: '100vh', position: 'relative', zIndex: 1 }}>
        <Navbar />
        <Routes>
          <Route path="/"          element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/chat"      element={<ChatPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}
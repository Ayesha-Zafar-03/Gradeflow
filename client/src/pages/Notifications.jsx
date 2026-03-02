import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { ArrowLeft, X, Bell } from 'lucide-react'

const API = import.meta.env.VITE_API_BASE_URL

export default function Notifications({ onBack }) {
  const { accessToken } = useAuth()
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const authHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${accessToken}`,
  }

  // Fetch notifications/sessions
  const fetchSessions = async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API}/sessions`, { headers: authHeaders })
      const data = await res.json()
      setSessions(data.data || [])
    } catch (err) {
      console.error(err)
      setError('Failed to load notifications.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSessions()
  }, [])

  // Delete single notification
  const deleteNotification = async (id) => {
    if (!confirm('Are you sure you want to delete this notification?')) return
    try {
      const res = await fetch(`${API}/notifications/${id}`, {
        method: 'DELETE',
        headers: authHeaders,
      })
      if (!res.ok) throw new Error('Delete failed')
      setSessions(prev => prev.filter(s => s.id !== id))
    } catch (err) {
      console.error(err)
      alert('Failed to delete notification')
      fetchSessions() // reload safely
    }
  }

  return (
    <div style={{
      padding: 32,
      maxWidth: 700,
      margin: '0 auto',
      fontFamily: "'Segoe UI', sans-serif",
      minHeight: '100vh',
      background: 'rgb(232,245,189)'
    }}>
      {/* Back Button */}
      <button
        onClick={onBack}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          background: 'rgb(162,203,139)',
          color: '#fff',
          border: 'none',
          borderRadius: 10,
          padding: '8px 14px',
          cursor: 'pointer',
          fontWeight: 600,
          marginBottom: 24
        }}
      >
        <ArrowLeft size={16} /> Back
      </button>

      <h1 style={{ fontSize: 20, fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>Notifications</h1>
      <p style={{ fontSize: 13, color: '#94a3b8', marginBottom: 28 }}>Your session activity</p>

      {loading ? (
        <p style={{ color: '#94a3b8' }}>Loading...</p>
      ) : sessions.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 60 }}>
          <Bell size={40} color="rgb(132,177,121)" style={{ marginBottom: 12 }} />
          <p style={{ color: '#94a3b8', fontSize: 14 }}>No notifications yet</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {sessions.map(s => (
            <div key={s.id} style={{
              background: '#fff',
              borderRadius: 12,
              padding: '16px 20px',
              border: '1px solid #f1f5f9',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#0f172a' }}>
                  Session "{s.title}" created
                </div>
                <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>
                  {new Date(s.created_at).toLocaleDateString()}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{
                  fontSize: 11,
                  fontWeight: 600,
                  padding: '3px 10px',
                  borderRadius: 999,
                  background: 'rgba(132,177,121,0.15)',
                  color: 'rgb(132,177,121)'
                }}>
                  {s.status}
                </span>
                <button
                  onClick={() => deleteNotification(s.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '4px 6px',
                    borderRadius: 6,
                    border: 'none',
                    background: 'rgb(239,68,68)',
                    color: '#fff',
                    cursor: 'pointer'
                  }}
                  title="Delete Notification"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
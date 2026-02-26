import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { Plus, FileText, Loader, X } from 'lucide-react'
import UploadCenter from './UploadCenter'
import SessionResults from './SessionResults'

const API = import.meta.env.VITE_API_BASE_URL

const statusConfig = {
  draft: { label: 'Draft', color: '#94a3b8', bg: '#f1f5f9' },
  queued: { label: 'Queued', color: '#3b82f6', bg: '#dbeafe' },
  grading: { label: 'Grading', color: '#f59e0b', bg: '#fef9c3' },
  review_required: { label: 'Review Required', color: '#f59e0b', bg: '#fef9c3' },
  completed: { label: 'Completed', color: '#22c55e', bg: '#dcfce7' },
  error: { label: 'Error', color: '#ef4444', bg: '#fee2e2' },
}

export default function Sessions() {
  const { accessToken } = useAuth()
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [title, setTitle] = useState('')
  const [rubricText, setRubricText] = useState('')
  const [totalMarks, setTotalMarks] = useState(100)
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')
  const [selectedSession, setSelectedSession] = useState(null)
  const [uploadSession, setUploadSession] = useState(null)
  const [viewingResults, setViewingResults] = useState(false)

  useEffect(() => {
    fetchSessions()
  }, [])

  const fetchSessions = async () => {
    try {
      const res = await fetch(`${API}/sessions`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      })
      const data = await res.json()
      setSessions(data.data || [])
    } catch (err) {
      console.error('Failed to fetch sessions:', err)
    } finally {
      setLoading(false)
    }
  }

  const createSession = async () => {
    if (!title.trim()) return setError('Title is required.')
    if (!rubricText.trim()) return setError('Rubric is required.')
    setCreating(true)
    setError('')
    try {
      const res = await fetch(`${API}/sessions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify({ title, rubric_text: rubricText, total_marks: totalMarks })
      })
      const data = await res.json()
      if (!res.ok) return setError(data.error)
      setSessions(prev => [data.data, ...prev])
      setTitle('')
      setRubricText('')
      setTotalMarks(100)
      setShowModal(false)
      setUploadSession(data.data)
    } catch (err) {
      setError('Failed to create session.')
    } finally {
      setCreating(false)
    }
  }

  const closeModal = () => {
    setShowModal(false)
    setError('')
    setTitle('')
    setRubricText('')
    setTotalMarks(100)
  }

  if (viewingResults && selectedSession) {
    return (
      <SessionResults
        session={selectedSession}
        onBack={() => {
          setViewingResults(false)
          setSelectedSession(null)
          fetchSessions()
        }}
      />
    )
  }

  return (
    <div style={{ fontFamily: "'Segoe UI', sans-serif" }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#0f172a', margin: 0 }}>Sessions</h1>
          <p style={{ fontSize: 13, color: '#94a3b8', margin: '4px 0 0' }}>Manage your grading sessions</p>
        </div>
        <button onClick={() => setShowModal(true)} style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '9px 18px', borderRadius: 10, border: 'none',
          background: 'linear-gradient(135deg, #16a34a, #15803d)',
          color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer'
        }}>
          <Plus size={15} /> New Session
        </button>
      </div>

      {/* Sessions Grid */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
          <Loader size={24} color="#16a34a" />
        </div>
      ) : sessions.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 0', color: '#94a3b8' }}>
          <FileText size={48} color="#e2e8f0" style={{ marginBottom: 12 }} />
          <p style={{ fontSize: 15, fontWeight: 600, color: '#64748b' }}>No sessions yet</p>
          <p style={{ fontSize: 13 }}>Click "New Session" to get started</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {sessions.map(session => {
            const s = statusConfig[session.status] || statusConfig.draft
            return (
              <div key={session.id}
                style={{
                  background: '#fff', borderRadius: 14, padding: '20px 22px',
                  border: '1px solid #f1f5f9',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                  transition: 'all 0.15s'
                }}
                onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.08)'}
                onMouseLeave={e => e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.04)'}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 10, background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FileText size={18} color="#16a34a" />
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 600, color: s.color, background: s.bg, padding: '3px 10px', borderRadius: 999 }}>
                    {s.label}
                  </span>
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>{session.title}</div>
                <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 4 }}>Total Marks: {session.total_marks || 100}</div>
                <div style={{ fontSize: 12, color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 4, marginBottom: 12 }}>
                  <FileText size={11} />
                  {session.submission_count || 0} submissions
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => setUploadSession(session)}
                    style={{ flex: 1, padding: '7px', borderRadius: 8, border: '1.5px solid #e2e8f0', background: '#fff', fontSize: 12, cursor: 'pointer', fontWeight: 500, color: '#374151' }}>
                    Upload
                  </button>
                  <button onClick={() => { setSelectedSession(session); setViewingResults(true) }}
                    style={{ flex: 1, padding: '7px', borderRadius: 8, border: 'none', background: 'linear-gradient(135deg, #16a34a, #15803d)', fontSize: 12, cursor: 'pointer', fontWeight: 600, color: '#fff' }}>
                    View Results
                  </button>
                </div>
                <div style={{ fontSize: 11, color: '#cbd5e1', marginTop: 8 }}>
                  {new Date(session.created_at).toLocaleDateString()}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* New Session Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: '#fff', borderRadius: 18, padding: '32px', width: 500, boxShadow: '0 20px 60px rgba(0,0,0,0.15)', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', margin: 0 }}>Create New Grading Session</h2>
              <button onClick={closeModal} style={{ background: '#f1f5f9', border: 'none', borderRadius: 8, width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                <X size={14} color="#64748b" />
              </button>
            </div>
            <p style={{ fontSize: 13, color: '#94a3b8', marginBottom: 24 }}>Fill in the details to start grading</p>

            {error && (
              <div style={{ background: '#fee2e2', color: '#ef4444', padding: '10px 14px', borderRadius: 8, fontSize: 13, marginBottom: 16 }}>{error}</div>
            )}

            <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>Session Title</label>
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Math Test Grade 8"
              style={{ width: '100%', padding: '10px 14px', borderRadius: 9, border: '1.5px solid #e2e8f0', fontSize: 13, outline: 'none', marginBottom: 16, boxSizing: 'border-box' }} autoFocus />

            <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>Grading Rubric</label>
            <textarea value={rubricText} onChange={e => setRubricText(e.target.value)} placeholder="e.g. Student should explain the types of pronouns properly with examples..." rows={4}
              style={{ width: '100%', padding: '10px 14px', borderRadius: 9, border: '1.5px solid #e2e8f0', fontSize: 13, outline: 'none', marginBottom: 16, boxSizing: 'border-box', resize: 'vertical', fontFamily: 'inherit' }} />

            <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>Total Marks</label>
            <input type="number" value={totalMarks} onChange={e => setTotalMarks(parseInt(e.target.value))} placeholder="100"
              style={{ width: '100%', padding: '10px 14px', borderRadius: 9, border: '1.5px solid #e2e8f0', fontSize: 13, outline: 'none', marginBottom: 24, boxSizing: 'border-box' }} />

            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={closeModal} style={{ flex: 1, padding: '10px', borderRadius: 9, border: '1.5px solid #e2e8f0', background: '#fff', fontSize: 13, cursor: 'pointer', fontWeight: 500 }}>Cancel</button>
              <button onClick={createSession} disabled={creating}
                style={{ flex: 1, padding: '10px', borderRadius: 9, border: 'none', background: 'linear-gradient(135deg, #16a34a, #15803d)', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                {creating ? 'Creating...' : 'Create & Upload Papers →'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Center Modal */}
      {uploadSession && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: '#fff', borderRadius: 18, padding: '32px', width: 540, maxHeight: '80vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.15)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div>
                <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', margin: 0 }}>{uploadSession.title}</h2>
                <p style={{ fontSize: 12, color: '#94a3b8', margin: '4px 0 0' }}>Upload answer sheets for grading</p>
              </div>
              <button onClick={() => { setUploadSession(null); fetchSessions() }} style={{ background: '#f1f5f9', border: 'none', borderRadius: 8, width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                <X size={16} color="#64748b" />
              </button>
            </div>
            <UploadCenter sessionId={uploadSession.id} onUploadComplete={() => fetchSessions()} />
          </div>
        </div>
      )}
    </div>
  )
}
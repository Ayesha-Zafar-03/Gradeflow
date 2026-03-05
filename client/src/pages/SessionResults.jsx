import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { ArrowLeft, Eye, Edit2, X, AlertTriangle, Trash2, RefreshCw, CheckCircle } from 'lucide-react'
import SessionAnalytics from './SessionAnalytics'

export default function SessionResults({ session, onBack }) {
  const { accessToken } = useAuth()
  const [submissions, setSubmissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('results')
  const [feedbackModal, setFeedbackModal] = useState(null)
  const [overrideModal, setOverrideModal] = useState(null)
  const [newScore, setNewScore] = useState('')
  const [newStudentId, setNewStudentId] = useState('')
  const [overrideReason, setOverrideReason] = useState('')
  const [saving, setSaving] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [exportingPDF, setExportingPDF] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [deletingSession, setDeletingSession] = useState(false)
  const [reprocessingId, setReprocessingId] = useState(null)
  const [reviewingId, setReviewingId] = useState(null)

  const totalMarks = session.total_marks || 100

  useEffect(() => { fetchSubmissions() }, [])

  const fetchSubmissions = async () => {
    try {
      const res = await fetch(`/api/sessions/${session.id}`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      })
      const data = await res.json()
      setSubmissions(data.data?.submissions || [])
    } catch (err) {
      console.error('Failed to fetch submissions:', err)
    } finally { setLoading(false) }
  }

  const getStudentLabel = (sub, index) => {
    if (sub.student_id && sub.student_id.trim()) return sub.student_id.trim()
    if (sub.file_name) return sub.file_name.replace(/\.[^/.]+$/, '')
    return `Submission-${index + 1}`
  }

  const getFeedback = (sub) => {
    try {
      if (!sub.ai_feedback) return null
      return typeof sub.ai_feedback === 'string' ? JSON.parse(sub.ai_feedback) : sub.ai_feedback
    } catch { return null }
  }

  const getScoreColor = (score) => {
    if (score === '--' || score === null || score === undefined) return '#94a3b8'
    const pct = (score / totalMarks) * 100
    if (pct >= 70) return 'rgb(132,177,121)'
    if (pct >= 40) return '#f59e0b'
    return '#ef4444'
  }

  const getPlagiarismPercent = (flagStatus) => {
    if (!flagStatus) return null
    const match = flagStatus.match(/(\d+)%/)
    return match ? parseInt(match[1]) : null
  }

  // ── Mark as Reviewed ─────────────────────────────────────────────────────
  const handleMarkReviewed = async (sub) => {
    setReviewingId(sub.id)
    try {
      const score = sub.final_score ?? sub.ai_score
      const res = await fetch(`/api/submissions/${sub.id}/override`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          final_score: score,
          override_reason: sub.override_reason || null,
          student_id: sub.student_id || undefined,
        })
      })
      if (!res.ok) throw new Error('Failed to mark as reviewed')
      setSubmissions(prev =>
        prev.map(s => s.id === sub.id ? { ...s, status: 'completed' } : s)
      )
    } catch (err) {
      console.error('Mark reviewed failed:', err)
      alert('Failed to mark as reviewed. Please try again.')
    } finally {
      setReviewingId(null)
    }
  }

  // ── Export CSV ────────────────────────────────────────────────────────────
  const handleExportCSV = async () => {
    setExporting(true)
    try {
      const res = await fetch(`/api/sessions/${session.id}/export-csv`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      })
      const data = await res.json().catch(() => null)

      if (!data) {
        const blob = await fetch(`/api/sessions/${session.id}/export-csv`, {
          headers: { Authorization: `Bearer ${accessToken}` }
        }).then(r => r.blob())
        downloadBlob(blob, `${session.title}-report.csv`)
        return
      }

      const header = 'Student ID,Score,Status,Feedback,Strengths,Improvements,Override Reason,Submitted At\n'
      const rows = submissions.map((sub, i) => {
        const studentId = getStudentLabel(sub, i)
        const score = sub.final_score ?? sub.ai_score ?? ''
        const fb = getFeedback(sub) || {}
        const clean = (s) => (s || '').replace(/"/g, '""')
        return `"${clean(studentId)}",${score},"${sub.status}","${clean(fb.feedback)}","${clean(fb.strengths)}","${clean(fb.improvements)}","${clean(sub.override_reason)}","${new Date(sub.created_at).toLocaleString()}"`
      }).join('\n')

      const blob = new Blob([header + rows], { type: 'text/csv' })
      downloadBlob(blob, `${session.title}-report.csv`)
    } catch (err) {
      console.error('CSV export failed:', err.message)
    } finally { setExporting(false) }
  }

  // ── Export PDF ────────────────────────────────────────────────────────────
  const handleExportPDF = async () => {
    setExportingPDF(true)
    try {
      const studentMap = Object.fromEntries(
        submissions.map((sub, i) => [sub.id, getStudentLabel(sub, i)])
      )
      const res = await fetch(`/api/sessions/${session.id}/export-pdf`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ studentMap }),
      })
      if (!res.ok || res.headers.get('content-type')?.includes('json')) {
        const getRes = await fetch(`/api/sessions/${session.id}/export-pdf`, {
          headers: { Authorization: `Bearer ${accessToken}` }
        })
        const blob = await getRes.blob()
        downloadBlob(blob, `${session.title}-report.pdf`)
        return
      }
      const blob = await res.blob()
      downloadBlob(blob, `${session.title}-report.pdf`)
    } catch (err) {
      console.error('PDF export failed:', err.message)
    } finally { setExportingPDF(false) }
  }

  const downloadBlob = (blob, filename) => {
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a); a.click(); a.remove()
    window.URL.revokeObjectURL(url)
  }

  // ── Reprocess ─────────────────────────────────────────────────────────────
  const handleReprocess = async (sub) => {
    if (!confirm(`Reprocess "${getStudentLabel(sub, 0)}"? This will re-run AI grading.`)) return
    setReprocessingId(sub.id)
    try {
      const res = await fetch(`/api/sessions/${session.id}/submissions/${sub.id}/reprocess`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}` }
      })
      if (!res.ok) throw new Error('Reprocess failed')
      setSubmissions(prev =>
        prev.map(s => s.id === sub.id ? { ...s, status: 'queued', ai_score: null, ai_feedback: null } : s)
      )
      alert('Reprocessing started — check back in a moment.')
    } catch (err) {
      console.error('Reprocess failed:', err)
      alert('Failed to reprocess. Please try again.')
    } finally { setReprocessingId(null) }
  }

  // ── Delete submission ─────────────────────────────────────────────────────
  const handleDeleteSubmission = async (subId) => {
    if (!confirm('Delete this submission? This cannot be undone.')) return
    setDeletingId(subId)
    try {
      const res = await fetch(`/api/submissions/${subId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${accessToken}` }
      })
      if (!res.ok) throw new Error('Delete failed')
      setSubmissions(prev => prev.filter(s => s.id !== subId))
    } catch (err) {
      console.error('Delete submission failed:', err)
      alert('Failed to delete submission.')
    } finally { setDeletingId(null) }
  }

  // ── Delete session ────────────────────────────────────────────────────────
  const handleDeleteSession = async () => {
    if (!confirm(`Delete session "${session.title}" and ALL its submissions? This cannot be undone.`)) return
    setDeletingSession(true)
    try {
      const res = await fetch(`/api/sessions/${session.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${accessToken}` }
      })
      if (!res.ok) throw new Error('Delete failed')
      onBack()
    } catch (err) {
      console.error('Delete session failed:', err)
      alert('Failed to delete session.')
      setDeletingSession(false)
    }
  }

  // ── Override save ─────────────────────────────────────────────────────────
  const handleOverrideSave = async () => {
    if (!newScore) return
    setSaving(true)
    try {
      await fetch(`/api/submissions/${overrideModal.id}/override`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
        body: JSON.stringify({
          final_score: parseInt(newScore),
          override_reason: overrideReason,
          student_id: newStudentId.trim() || undefined,
        })
      })
      setSubmissions(prev => prev.map(s =>
        s.id === overrideModal.id
          ? { ...s, final_score: parseInt(newScore), override_reason: overrideReason, student_id: newStudentId.trim() || s.student_id, status: 'completed' }
          : s
      ))
      setOverrideModal(null); setNewScore(''); setOverrideReason(''); setNewStudentId('')
    } catch (err) { console.error('Override failed:', err) }
    finally { setSaving(false) }
  }

  // ── Derived stats ─────────────────────────────────────────────────────────
  const gradedSubmissions = submissions.filter(s => s.ai_score !== null)
  const scores = gradedSubmissions.map(s => parseFloat(s.final_score ?? s.ai_score)).filter(n => !isNaN(n))
  const classAverage = scores.length > 0 ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : '--'
  const highestScore = scores.length > 0 ? Math.max(...scores) : '--'
  const lowestScore  = scores.length > 0 ? Math.min(...scores) : '--'

  const closeBtn = {
    background: 'rgb(162,203,139)', border: 'none', borderRadius: 8,
    width: 30, height: 30, display: 'flex', alignItems: 'center',
    justifyContent: 'center', cursor: 'pointer',
  }

  return (
    <div style={{ fontFamily: "'Segoe UI', sans-serif", padding: 28, minHeight: '100vh', background: '#C7EABB' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <button onClick={onBack} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', cursor: 'pointer', color: '#0f172a', fontSize: 13, fontWeight: 500, marginBottom: 8, padding: 0 }}>
            <ArrowLeft size={16} /> Back to Sessions
          </button>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#0f172a', margin: '0 0 4px 0' }}>{session.title}</h1>
          <p style={{ fontSize: 13, color: '#0f172a', margin: 0 }}>
            Total Marks: {totalMarks} · {submissions.length} Submission{submissions.length !== 1 ? 's' : ''}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <button onClick={handleExportCSV} disabled={exporting} style={{ background: '#fff', color: '#0f172a', border: '1px solid #94a3b8', padding: '10px 18px', borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            {exporting ? 'Exporting...' : 'Export CSV'}
          </button>
          <button onClick={handleExportPDF} disabled={exportingPDF} style={{ background: 'rgb(132,177,121)', color: '#fff', border: 'none', padding: '10px 18px', borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            {exportingPDF ? 'Generating...' : 'Export PDF'}
          </button>
          <button onClick={handleDeleteSession} disabled={deletingSession} style={{ background: '#fee2e2', color: '#ef4444', border: '1px solid #fca5a5', padding: '10px 18px', borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Trash2 size={14} /> {deletingSession ? 'Deleting...' : 'Delete Session'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 24, background: '#e0f1d9', borderRadius: 10, padding: 4, width: 'fit-content' }}>
        {['results', 'analytics'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} style={{
            padding: '8px 24px', borderRadius: 8, border: 'none', cursor: 'pointer',
            fontSize: 13, fontWeight: 600, textTransform: 'capitalize',
            background: activeTab === tab ? '#fff' : 'transparent',
            color: activeTab === tab ? '#0f172a' : '#64748b',
            boxShadow: activeTab === tab ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
            transition: 'all 0.15s'
          }}>
            {tab === 'results' ? 'Results' : 'Analytics'}
          </button>
        ))}
      </div>

      {/* Results Tab */}
      {activeTab === 'results' && (
        <>
          {/* Stat Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 28 }}>
            {[
              { label: 'Class Average', value: classAverage, color: '#0f172a' },
              { label: 'Highest Score', value: highestScore, color: 'rgb(132,177,121)' },
              { label: 'Lowest Score',  value: lowestScore,  color: lowestScore === 0 ? '#ef4444' : '#0f172a' }
            ].map((stat, i) => (
              <div key={i} style={{ background: '#fff', borderRadius: 14, padding: 24, border: '1px solid #94a3b8', textAlign: 'center', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                <div style={{ fontSize: 12, color: '#64748b', marginBottom: 10 }}>{stat.label}</div>
                <div style={{ fontSize: 36, fontWeight: 800, color: stat.color, letterSpacing: '-1px' }}>{stat.value}</div>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>out of {totalMarks}</div>
              </div>
            ))}
          </div>

          {/* Submissions Table */}
          <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #94a3b8', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.04)', marginBottom: 24 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'rgb(132,177,121)' }}>
                  {['Student ID', 'Status', 'Score', 'Actions'].map(h => (
                    <th key={h} style={{ padding: '14px 20px', textAlign: 'left', fontSize: 13, color: '#fff', fontWeight: 600 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={4} style={{ padding: '40px', textAlign: 'center', color: '#64748b', fontSize: 13 }}>Loading submissions...</td></tr>
                ) : submissions.length === 0 ? (
                  <tr><td colSpan={4} style={{ padding: '40px', textAlign: 'center', color: '#64748b', fontSize: 13 }}>No submissions yet — upload answer sheets to get started</td></tr>
                ) : submissions.map((sub, index) => {
                  const score = sub.final_score ?? sub.ai_score
                  const scoreColor = getScoreColor(score)
                  const feedback = getFeedback(sub)
                  const isCompleted = sub.status === 'completed'
                  const isReviewRequired = sub.status === 'review_required'
                  const isGraded = isCompleted || isReviewRequired
                  const plagPct = getPlagiarismPercent(sub.flag_status)
                  const studentLabel = getStudentLabel(sub, index)
                  const isReprocessing = reprocessingId === sub.id
                  const isReviewing = reviewingId === sub.id

                  return (
                    <tr key={sub.id} style={{ borderTop: '1px solid #f1f5f9', transition: 'background 0.1s' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>

                      {/* Student ID */}
                      <td style={{ padding: '14px 20px', fontSize: 13, fontWeight: 500, color: '#0f172a' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{ fontWeight: 600 }}>{studentLabel}</div>
                          {plagPct && (
                            <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 999, background: '#fee2e2', color: '#ef4444', display: 'flex', alignItems: 'center', gap: 3 }}>
                              <AlertTriangle size={9} /> {plagPct}% match
                            </span>
                          )}
                        </div>
                        {sub.override_reason && (
                          <div style={{ fontSize: 11, color: '#8b5cf6', marginTop: 2 }}>Override applied</div>
                        )}
                        {sub.student_id && sub.file_name && sub.student_id !== sub.file_name && (
                          <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 2 }}>
                            File: {sub.file_name.replace(/\.[^/.]+$/, '')}
                          </div>
                        )}
                      </td>

                      {/* Status */}
                      <td style={{ padding: '14px 20px' }}>
                        <span style={{
                          fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 999,
                          background: isCompleted ? 'rgb(199,234,187)' : isReviewRequired ? '#fef3c7' : sub.status === 'error' ? '#fee2e2' : sub.status === 'queued' ? '#fef9c3' : '#f1f5f9',
                          color: isCompleted ? 'rgb(80,130,70)' : isReviewRequired ? '#d97706' : sub.status === 'error' ? '#ef4444' : sub.status === 'queued' ? '#d97706' : '#64748b',
                        }}>
                          {isCompleted ? 'Graded ✓' : isReviewRequired ? 'Review Required' : sub.status === 'queued' ? 'Queued' : sub.status === 'error' ? 'Error' : sub.status === 'grading' ? 'Grading...' : sub.status}
                        </span>
                      </td>

                      {/* Score */}
                      <td style={{ padding: '14px 20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontSize: 16, fontWeight: 800, color: scoreColor }}>
                            {score !== null && score !== undefined ? `${score}/${totalMarks}` : '—'}
                          </span>
                          {/* ── Mark as Reviewed button next to score ── */}
                          {isReviewRequired && (
                            <button
                              onClick={() => handleMarkReviewed(sub)}
                              disabled={isReviewing}
                              style={{
                                display: 'flex', alignItems: 'center', gap: 4,
                                padding: '4px 10px', borderRadius: 7, border: 'none',
                                background: isReviewing ? '#e0f1d9' : 'rgb(132,177,121)',
                                color: '#fff', fontSize: 11, fontWeight: 700,
                                cursor: isReviewing ? 'not-allowed' : 'pointer',
                                whiteSpace: 'nowrap', transition: 'all 0.15s'
                              }}>
                              <CheckCircle size={11} />
                              {isReviewing ? 'Saving...' : 'Mark Reviewed'}
                            </button>
                          )}
                        </div>
                      </td>

                      {/* Actions */}
                      <td style={{ padding: '14px 20px' }}>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {feedback && (
                            <button
                              onClick={() => setFeedbackModal({ sub, feedback })}
                              style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 10px', borderRadius: 7, border: '1px solid #94a3b8', background: '#fff', fontSize: 11, cursor: 'pointer', fontWeight: 500, color: '#374151' }}>
                              <Eye size={11} /> Feedback
                            </button>
                          )}
                          {isGraded && (
                            <button
                              onClick={() => {
                                setOverrideModal(sub)
                                setNewScore(String(score || 0))
                                setOverrideReason(sub.override_reason || '')
                                setNewStudentId(sub.student_id || '')
                              }}
                              style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 10px', borderRadius: 7, border: 'none', background: 'rgb(132,177,121)', fontSize: 11, cursor: 'pointer', fontWeight: 600, color: '#fff' }}>
                              <Edit2 size={11} /> Override
                            </button>
                          )}
                          <button
                            onClick={() => handleReprocess(sub)}
                            disabled={isReprocessing}
                            title="Re-run AI grading on this submission"
                            style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 10px', borderRadius: 7, border: '1px solid rgb(199,234,187)', background: isReprocessing ? 'rgb(232,245,189)' : '#fff', fontSize: 11, cursor: isReprocessing ? 'not-allowed' : 'pointer', fontWeight: 600, color: 'rgb(80,130,70)', transition: 'all 0.15s' }}>
                            <RefreshCw size={11} style={{ animation: isReprocessing ? 'spin 1s linear infinite' : 'none' }} />
                            {isReprocessing ? 'Queuing...' : 'Reprocess'}
                          </button>
                          <button
                            onClick={() => handleDeleteSubmission(sub.id)}
                            disabled={deletingId === sub.id}
                            style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 10px', borderRadius: 7, border: 'none', background: '#fee2e2', fontSize: 11, cursor: 'pointer', fontWeight: 600, color: '#ef4444' }}>
                            <Trash2 size={11} /> {deletingId === sub.id ? '...' : 'Delete'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {activeTab === 'analytics' && <SessionAnalytics session={session} />}

      {/* Back button */}
      <button onClick={onBack} style={{ width: '100%', padding: '14px', borderRadius: 12, border: 'none', background: 'rgb(162,203,139)', color: '#0f172a', fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 24 }}>
        <ArrowLeft size={16} /> Back to Dashboard
      </button>

      {/* ── Feedback Modal ── */}
      {feedbackModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: '#fff', borderRadius: 18, padding: 32, width: 520, maxHeight: '80vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', margin: 0 }}>
                {getStudentLabel(feedbackModal.sub, 0)}
              </h3>
              <button onClick={() => setFeedbackModal(null)} style={closeBtn}><X size={14} color='#0f172a' /></button>
            </div>
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <div style={{ fontSize: 48, fontWeight: 800, color: getScoreColor(feedbackModal.sub.final_score ?? feedbackModal.sub.ai_score) }}>
                {(feedbackModal.sub.final_score ?? feedbackModal.sub.ai_score)}/{totalMarks}
              </div>
              {/* Mark as Reviewed inside feedback modal too */}
              {feedbackModal.sub.status === 'review_required' && (
                <button
                  onClick={async () => {
                    await handleMarkReviewed(feedbackModal.sub)
                    setFeedbackModal(prev => ({ ...prev, sub: { ...prev.sub, status: 'completed' } }))
                  }}
                  style={{ marginTop: 12, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 20px', borderRadius: 8, border: 'none', background: 'rgb(132,177,121)', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
                  <CheckCircle size={14} /> Mark as Reviewed
                </button>
              )}
              {feedbackModal.sub.status === 'completed' && (
                <div style={{ marginTop: 10, fontSize: 12, color: 'rgb(80,130,70)', fontWeight: 600 }}>✓ Reviewed</div>
              )}
            </div>
            {feedbackModal.feedback?.feedback && (
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>AI Feedback</div>
                <p style={{ fontSize: 13, color: '#374151', lineHeight: 1.6, margin: 0, background: '#f8fafc', padding: 12, borderRadius: 8 }}>{feedbackModal.feedback.feedback}</p>
              </div>
            )}
            {feedbackModal.feedback?.strengths && (
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#16a34a', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>Strengths</div>
                <p style={{ fontSize: 13, color: '#374151', lineHeight: 1.6, margin: 0, background: '#f0fdf4', padding: 12, borderRadius: 8 }}>{feedbackModal.feedback.strengths}</p>
              </div>
            )}
            {feedbackModal.feedback?.improvements && (
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>Areas for Improvement</div>
                <p style={{ fontSize: 13, color: '#374151', lineHeight: 1.6, margin: 0, background: '#fffbeb', padding: 12, borderRadius: 8 }}>{feedbackModal.feedback.improvements}</p>
              </div>
            )}
            <button onClick={() => setFeedbackModal(null)} style={{ width: '100%', padding: 11, borderRadius: 9, border: 'none', background: 'rgb(162,203,139)', color: '#0f172a', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
              Close
            </button>
          </div>
        </div>
      )}

      {/* ── Override Modal ── */}
      {overrideModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: '#fff', borderRadius: 18, padding: 32, width: 440 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', margin: 0 }}>Override Grade</h3>
              <button onClick={() => setOverrideModal(null)} style={closeBtn}><X size={14} color='#0f172a' /></button>
            </div>
            <div style={{ margin: '14px 0' }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', marginBottom: 4, display: 'block' }}>
                Student ID <span style={{ color: '#94a3b8', fontWeight: 400 }}>(used in CSV/PDF exports)</span>
              </label>
              <input
                type="text"
                placeholder="e.g. STU-001 or John Smith"
                value={newStudentId}
                onChange={e => setNewStudentId(e.target.value)}
                style={{ width: '100%', padding: 10, borderRadius: 8, border: '1.5px solid rgb(199,234,187)', fontSize: 14, boxSizing: 'border-box', fontFamily: 'inherit', outline: 'none' }}
              />
            </div>
            <div style={{ margin: '14px 0' }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', marginBottom: 4, display: 'block' }}>New Score (out of {totalMarks})</label>
              <input
                type="number" min={0} max={totalMarks}
                value={newScore}
                onChange={e => setNewScore(e.target.value)}
                style={{ width: '100%', padding: 10, borderRadius: 8, border: '1.5px solid rgb(199,234,187)', fontSize: 14, boxSizing: 'border-box', outline: 'none' }}
              />
            </div>
            <div style={{ margin: '14px 0' }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', marginBottom: 4, display: 'block' }}>Reason for Override</label>
              <textarea
                value={overrideReason}
                onChange={e => setOverrideReason(e.target.value)}
                rows={3}
                placeholder="e.g. Marked question 3 manually"
                style={{ width: '100%', padding: 10, borderRadius: 8, border: '1.5px solid rgb(199,234,187)', fontSize: 14, resize: 'vertical', boxSizing: 'border-box', fontFamily: 'inherit', outline: 'none' }}
              />
            </div>
            <button onClick={handleOverrideSave} disabled={saving} style={{ width: '100%', padding: 12, borderRadius: 9, border: 'none', background: 'rgb(132,177,121)', color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer', marginTop: 4 }}>
              {saving ? 'Saving...' : 'Save Override'}
            </button>
            <button onClick={() => setOverrideModal(null)} style={{ width: '100%', padding: 11, borderRadius: 9, border: 'none', background: 'rgb(162,203,139)', color: '#0f172a', fontSize: 13, fontWeight: 600, cursor: 'pointer', marginTop: 8 }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
    </div>
  )
}
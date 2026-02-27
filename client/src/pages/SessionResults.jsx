import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { ArrowLeft, Eye, Edit2, X } from 'lucide-react'

export default function SessionResults({ session, onBack }) {
  const { accessToken } = useAuth()
  const [submissions, setSubmissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [feedbackModal, setFeedbackModal] = useState(null)
  const [overrideModal, setOverrideModal] = useState(null)
  const [newScore, setNewScore] = useState('')
  const [overrideReason, setOverrideReason] = useState('')
  const [saving, setSaving] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [exportingPDF, setExportingPDF] = useState(false)

  const totalMarks = session.total_marks || 100

  useEffect(() => {
    fetchSubmissions()
  }, [])

  const fetchSubmissions = async () => {
    try {
      const res = await fetch(`/api/sessions/${session.id}`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      })
      const data = await res.json()
      setSubmissions(data.data?.submissions || [])
    } catch (err) {
      console.error('Failed to fetch submissions:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleExportCSV = async () => {
    setExporting(true)
    try {
      const res = await fetch(`/api/sessions/${session.id}/export-csv`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      })
      const blob = await res.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `${session.title}-report.csv`)
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (err) {
      console.error('CSV export failed:', err.message)
    } finally {
      setExporting(false)
    }
  }

  const handleExportPDF = async () => {
    setExportingPDF(true)
    try {
      const res = await fetch(`/api/sessions/${session.id}/export-pdf`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      })
      const blob = await res.blob()
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `${session.title}-report.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (err) {
      console.error('PDF export failed:', err.message)
    } finally {
      setExportingPDF(false)
    }
  }

  const gradedSubmissions = submissions.filter(s => s.ai_score !== null)
  const scores = gradedSubmissions.map(s => s.final_score ?? s.ai_score)
  const classAverage = scores.length > 0 ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : '--'
  const highestScore = scores.length > 0 ? Math.max(...scores) : '--'
  const lowestScore = scores.length > 0 ? Math.min(...scores) : '--'

  const getSubmissionLabel = (sub, index) => {
    if (sub.student_id) return sub.student_id
    return sub.file_name?.replace(/\.[^/.]+$/, '') || `Submission-${index + 1}`
  }

  const getFeedback = (sub) => {
    try {
      return typeof sub.ai_feedback === 'string'
        ? JSON.parse(sub.ai_feedback)
        : sub.ai_feedback
    } catch {
      return null
    }
  }

  const handleOverrideSave = async () => {
    if (!newScore) return
    setSaving(true)
    try {
      await fetch(`/api/submissions/${overrideModal.id}/override`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          final_score: parseInt(newScore),
          override_reason: overrideReason
        })
      })
      setSubmissions(prev => prev.map(s =>
        s.id === overrideModal.id ? { ...s, final_score: parseInt(newScore) } : s
      ))
      setOverrideModal(null)
      setNewScore('')
      setOverrideReason('')
    } catch (err) {
      console.error('Override failed:', err)
    } finally {
      setSaving(false)
    }
  }

  const getScoreColor = (score) => {
    if (score === '--' || score === null) return '#94a3b8'
    const pct = (score / totalMarks) * 100
    if (pct >= 70) return '#16a34a'
    if (pct >= 40) return '#f59e0b'
    return '#ef4444'
  }

  return (
    <div style={{ fontFamily: "'Segoe UI', sans-serif", padding: '28px', maxWidth: 1000, margin: '0 auto' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <button onClick={onBack} style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: 'none', border: 'none', cursor: 'pointer',
            color: '#64748b', fontSize: 13, fontWeight: 500, marginBottom: 8, padding: 0
          }}>
            <ArrowLeft size={16} /> Back to Sessions
          </button>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#0f172a', margin: '0 0 4px 0' }}>
            {session.title}
          </h1>
          <p style={{ fontSize: 13, color: '#94a3b8', margin: 0 }}>
            Total Marks: {totalMarks} · {submissions.length} Submission{submissions.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Export Buttons */}
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <button onClick={handleExportCSV} disabled={exporting} style={{
            background: '#f1f5f9', color: '#0f172a', border: 'none',
            padding: '12px 20px', borderRadius: 10, fontSize: 14,
            fontWeight: 600, cursor: 'pointer'
          }}>
            {exporting ? '⏳ Exporting...' : '⬇ Export CSV'}
          </button>
          <button onClick={handleExportPDF} disabled={exportingPDF} style={{
            background: '#16a34a', color: '#fff', border: 'none',
            padding: '12px 20px', borderRadius: 10, fontSize: 14,
            fontWeight: 600, cursor: 'pointer'
          }}>
            {exportingPDF ? '⏳ Generating...' : '📄 Export PDF'}
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 28 }}>
        {[
          { label: 'Class Average', value: classAverage, color: '#0f172a' },
          { label: 'Highest Score', value: highestScore, color: '#16a34a' },
          { label: 'Lowest Score', value: lowestScore, color: lowestScore === 0 ? '#ef4444' : '#0f172a' },
        ].map((stat, i) => (
          <div key={i} style={{
            background: '#fff', borderRadius: 14, padding: '24px',
            border: '1px solid #f1f5f9', textAlign: 'center',
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
          }}>
            <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 10 }}>{stat.label}</div>
            <div style={{ fontSize: 36, fontWeight: 800, color: stat.color, letterSpacing: '-1px' }}>
              {stat.value}
            </div>
            <div style={{ fontSize: 11, color: '#cbd5e1', marginTop: 4 }}>out of {totalMarks}</div>
          </div>
        ))}
      </div>

      {/* Submissions Table */}
      <div style={{
        background: '#fff', borderRadius: 14, border: '1px solid #f1f5f9',
        overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.04)', marginBottom: 24
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#0f172a' }}>
              {['Student ID', 'Status', 'Score', 'Actions'].map(h => (
                <th key={h} style={{
                  padding: '14px 20px', textAlign: 'left',
                  fontSize: 13, color: '#fff', fontWeight: 600
                }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} style={{ padding: '40px', textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>
                  Loading submissions...
                </td>
              </tr>
            ) : submissions.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ padding: '40px', textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>
                  No submissions yet — upload answer sheets to get started
                </td>
              </tr>
            ) : (
              submissions.map((sub, index) => {
                const score = sub.final_score ?? sub.ai_score
                const scoreColor = getScoreColor(score)
                const feedback = getFeedback(sub)
                const isGraded = sub.status === 'review_required' || sub.status === 'completed'

                return (
                  <tr
                    key={sub.id}
                    style={{ borderTop: '1px solid #f8fafc' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <td style={{ padding: '14px 20px', fontSize: 13, fontWeight: 500, color: '#0f172a' }}>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>
                        {sub.student_id || getSubmissionLabel(sub, index)}
                      </div>
                      {sub.student_id && (
                        <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>
                          {sub.file_name?.replace(/\.[^/.]+$/, '') || `Submission-${index + 1}`}
                        </div>
                      )}
                      {sub.override_reason && (
                        <div style={{ fontSize: 11, color: '#8b5cf6', marginTop: 2 }}>⚠ Override applied</div>
                      )}
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <span style={{
                        fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 999,
                        background: isGraded ? '#dcfce7' : sub.status === 'error' ? '#fee2e2' : '#fef9c3',
                        color: isGraded ? '#16a34a' : sub.status === 'error' ? '#ef4444' : '#f59e0b'
                      }}>
                        {isGraded ? 'graded' : sub.status}
                      </span>
                    </td>
                    <td style={{ padding: '14px 20px', fontSize: 16, fontWeight: 800, color: scoreColor }}>
                      {score !== null && score !== undefined ? `${score}/${totalMarks}` : '—'}
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ display: 'flex', gap: 8 }}>
                        {feedback && (
                          <button
                            onClick={() => setFeedbackModal({ sub, feedback })}
                            style={{
                              display: 'flex', alignItems: 'center', gap: 5,
                              padding: '6px 12px', borderRadius: 7,
                              border: '1px solid #e2e8f0', background: '#fff',
                              fontSize: 12, cursor: 'pointer', fontWeight: 500, color: '#374151'
                            }}>
                            <Eye size={12} /> View Feedback
                          </button>
                        )}
                        {isGraded && (
                          <button
                            onClick={() => { setOverrideModal(sub); setNewScore(String(score || 0)) }}
                            style={{
                              display: 'flex', alignItems: 'center', gap: 5,
                              padding: '6px 12px', borderRadius: 7, border: 'none',
                              background: '#8b5cf6', fontSize: 12, cursor: 'pointer',
                              fontWeight: 600, color: '#fff'
                            }}>
                            <Edit2 size={12} /> Override
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Back Button */}
      <button onClick={onBack} style={{
        width: '100%', padding: '14px', borderRadius: 12, border: 'none',
        background: '#0f172a', color: '#fff', fontSize: 14, fontWeight: 600,
        cursor: 'pointer', display: 'flex', alignItems: 'center',
        justifyContent: 'center', gap: 8
      }}>
        <ArrowLeft size={16} /> Back to Dashboard
      </button>

      {/* View Feedback Modal */}
      {feedbackModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div style={{
            background: '#fff', borderRadius: 18, padding: '32px',
            width: 520, maxHeight: '80vh', overflowY: 'auto',
            boxShadow: '0 20px 60px rgba(0,0,0,0.2)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', margin: 0 }}>
                {feedbackModal.sub.student_id || getSubmissionLabel(feedbackModal.sub, 0)}
              </h3>
              <button onClick={() => setFeedbackModal(null)} style={{
                background: '#f1f5f9', border: 'none', borderRadius: 8,
                width: 30, height: 30, display: 'flex', alignItems: 'center',
                justifyContent: 'center', cursor: 'pointer'
              }}>
                <X size={14} color="#64748b" />
              </button>
            </div>

            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <div style={{
                fontSize: 48, fontWeight: 800,
                color: getScoreColor(feedbackModal.sub.final_score ?? feedbackModal.sub.ai_score)
              }}>
                {(feedbackModal.sub.final_score ?? feedbackModal.sub.ai_score)}/{totalMarks}
              </div>
            </div>

            {feedbackModal.feedback?.feedback && (
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>AI Feedback</div>
                <p style={{ fontSize: 13, color: '#374151', lineHeight: 1.6, margin: 0, background: '#f8fafc', padding: '12px', borderRadius: 8 }}>
                  {feedbackModal.feedback.feedback}
                </p>
              </div>
            )}
            {feedbackModal.feedback?.strengths && (
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#16a34a', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>Strengths</div>
                <p style={{ fontSize: 13, color: '#374151', lineHeight: 1.6, margin: 0, background: '#f0fdf4', padding: '12px', borderRadius: 8 }}>
                  {feedbackModal.feedback.strengths}
                </p>
              </div>
            )}
            {feedbackModal.feedback?.improvements && (
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>Areas for Improvement</div>
                <p style={{ fontSize: 13, color: '#374151', lineHeight: 1.6, margin: 0, background: '#fffbeb', padding: '12px', borderRadius: 8 }}>
                  {feedbackModal.feedback.improvements}
                </p>
              </div>
            )}

            <button onClick={() => setFeedbackModal(null)} style={{
              width: '100%', padding: '11px', borderRadius: 9, border: 'none',
              background: '#0f172a', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer'
            }}>
              Close
            </button>
          </div>
        </div>
      )}

      {/* Override Modal */}
      {overrideModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div style={{
            background: '#fff', borderRadius: 18, padding: '32px',
            width: 440, boxShadow: '0 20px 60px rgba(0,0,0,0.2)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', margin: 0 }}>Override Grade</h3>
              <button onClick={() => setOverrideModal(null)} style={{
                background: '#f1f5f9', border: 'none', borderRadius: 8,
                width: 30, height: 30, display: 'flex', alignItems: 'center',
                justifyContent: 'center', cursor: 'pointer'
              }}>
                <X size={14} color="#64748b" />
              </button>
            </div>
            <p style={{ fontSize: 12, color: '#94a3b8', marginBottom: 20 }}>
              Current score: {(overrideModal.final_score ?? overrideModal.ai_score)}/{totalMarks}
            </p>

            <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>
              New Score (max: {totalMarks})
            </label>
            <input
              type="number"
              value={newScore}
              onChange={e => setNewScore(e.target.value)}
              min={0}
              max={totalMarks}
              style={{
                width: '100%', padding: '10px 14px', borderRadius: 9,
                border: '1.5px solid #e2e8f0', fontSize: 13, outline: 'none',
                marginBottom: 16, boxSizing: 'border-box'
              }}
              autoFocus
            />

            <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>
              Reason for Override
            </label>
            <textarea
              value={overrideReason}
              onChange={e => setOverrideReason(e.target.value)}
              placeholder="Explain why you are changing this grade..."
              rows={3}
              style={{
                width: '100%', padding: '10px 14px', borderRadius: 9,
                border: '1.5px solid #e2e8f0', fontSize: 13, outline: 'none',
                marginBottom: 20, boxSizing: 'border-box', resize: 'none', fontFamily: 'inherit'
              }}
            />

            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setOverrideModal(null)} style={{
                flex: 1, padding: '10px', borderRadius: 9,
                border: '1.5px solid #e2e8f0', background: '#fff',
                fontSize: 13, cursor: 'pointer', fontWeight: 500
              }}>
                Cancel
              </button>
              <button onClick={handleOverrideSave} disabled={saving} style={{
                flex: 1, padding: '10px', borderRadius: 9, border: 'none',
                background: '#8b5cf6', color: '#fff', fontSize: 13,
                fontWeight: 600, cursor: 'pointer'
              }}>
                {saving ? 'Saving...' : 'Save Override'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
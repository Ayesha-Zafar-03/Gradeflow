import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import { Plus, FileText, Loader, X, Upload, BarChart2 } from 'lucide-react'
import SessionResults from './SessionResults'

const statusConfig = {
  draft: { label: 'Draft', color: 'rgb(162,203,139)', bg: 'rgba(162,203,139,0.15)' },
  queued: { label: 'Queued', color: 'rgb(132,177,121)', bg: 'rgba(132,177,121,0.15)' },
  grading: { label: 'Grading', color: 'rgb(199,234,187)', bg: 'rgba(199,234,187,0.15)' },
  review_required: { label: 'Review Required', color: 'rgb(232,245,189)', bg: 'rgba(232,245,189,0.15)' },
  completed: { label: 'Completed', color: 'rgb(132,177,121)', bg: 'rgba(132,177,121,0.15)' },
  error: { label: 'Error', color: '#ef4444', bg: 'rgba(239,68,68,0.15)' },
}

export default function Sessions({ courseId }) {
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

  const authHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${accessToken || localStorage.getItem('accessToken')}`,
  }

  useEffect(() => { fetchSessions() }, [])

  const fetchSessions = async () => {
    try {
      const res = await fetch('/sessions', { headers: authHeaders })
      const data = await res.json()
      setSessions(data.data || [])
    } catch (err) { console.error('Failed to fetch sessions:', err) }
    finally { setLoading(false) }
  }

  const createSession = async () => {
    if (!title.trim()) return setError('Title is required.')
    if (!rubricText.trim()) return setError('Rubric is required.')
    setCreating(true)
    setError('')
    try {
      const res = await fetch('/sessions', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({ title, rubric_text: rubricText, total_marks: totalMarks, course_id: courseId || null })
      })
      const data = await res.json()
      if (!res.ok) return setError(data.error)
      setSessions(prev => [data.data, ...prev])
      setTitle(''); setRubricText(''); setTotalMarks(100)
      setShowModal(false)
      setUploadSession(data.data)
    } catch { setError('Failed to create session.') }
    finally { setCreating(false) }
  }

  const closeModal = () => {
    setShowModal(false); setError(''); setTitle(''); setRubricText(''); setTotalMarks(100)
  }

  if (viewingResults && selectedSession) {
    return <SessionResults session={selectedSession} onBack={() => { setViewingResults(false); setSelectedSession(null); fetchSessions() }} />
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={{ width: '100%', maxWidth: 1200, marginBottom: 24, display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
  <button
    onClick={() => window.history.back()} // simple back navigation
    style={{
      padding: '6px 12px',
      borderRadius: 10,
      border: 'none',
      background: 'rgb(162,203,139)',
      color: '#0f172a',
      fontWeight: 600,
      cursor: 'pointer',
      marginBottom: 12
    }}
  >
    ← Back
  </button>
</div>
      <div style={styles.header}>
        <div>
          <h1 style={styles.heading}>Sessions</h1>
          <p style={styles.subheading}>Manage your grading sessions</p>
        </div>
        <button style={styles.newBtn} onClick={() => setShowModal(true)}>
          <Plus size={16} /> New Session
        </button>
      </div>

      {/* Sessions Grid */}
      {loading ? (
        <div style={styles.loader}><Loader size={28} color="rgb(132,177,121)" /></div>
      ) : sessions.length === 0 ? (
        <div style={styles.empty}>
          <FileText size={48} color="rgba(132,177,121,0.3)" style={{ marginBottom: 12 }} />
          <p style={styles.emptyTitle}>No sessions yet</p>
          <p style={styles.emptySub}>Click "New Session" to get started</p>
        </div>
      ) : (
        <div style={styles.grid}>
          {sessions.map(session => {
            const s = statusConfig[session.status] || statusConfig.draft
            return (
              <div key={session.id} style={styles.card}>
                <div style={styles.cardHeader}>
                  <div style={styles.iconCircle}><FileText size={20} color="rgb(132,177,121)" /></div>
                  <span style={{ ...styles.status, color: s.color, background: s.bg }}>{s.label}</span>
                </div>
                <h2 style={styles.sessionTitle}>{session.title}</h2>
                <p style={styles.sessionInfo}>Total Marks: {session.total_marks || 100}</p>
                <p style={styles.sessionInfo}><BarChart2 size={12} /> {session.submission_count || 0} submissions</p>
                <div style={styles.cardActions}>
                  <button style={styles.uploadBtn} onClick={() => setUploadSession(session)}><Upload size={14} /> Upload</button>
                  <button style={styles.viewBtn} onClick={() => { setSelectedSession(session); setViewingResults(true) }}>View Results</button>
                </div>
                <p style={styles.date}>{new Date(session.created_at).toLocaleDateString()}</p>
              </div>
            )
          })}
        </div>
      )}

      {/* Create Session Modal */}
      {showModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <button onClick={closeModal} style={styles.modalBack}>← Back</button>
            <h2>Create New Session</h2>
            {error && <p style={{ color:'#ef4444', fontSize:12 }}>{error}</p>}
            <input placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} style={styles.input} />
            <textarea placeholder="Rubric" value={rubricText} onChange={e => setRubricText(e.target.value)} style={styles.textarea} />
            <input type="number" placeholder="Total Marks" value={totalMarks} onChange={e => setTotalMarks(e.target.value)} style={styles.input} />
            <button onClick={createSession} disabled={creating} style={styles.createBtn}>{creating?'Creating...':'Create Session'}</button>
          </div>
        </div>
      )}

      {/* Upload Center Modal */}
      {uploadSession && <UploadCenterModal session={uploadSession} onClose={() => { setUploadSession(null); fetchSessions() }} />}
    </div>
  )
}

/* Upload Center Modal */
function UploadCenterModal({ session, onClose }) {
  const { accessToken } = useAuth()
  const [files, setFiles] = useState([])
  const [dragging, setDragging] = useState(false)
  const fileInputRef = useRef()

  const removeFile = (id) => setFiles(prev => prev.filter(f => f.id !== id))
  const pendingCount = files.filter(f => f.status === 'pending').length

  const uploadAll = async () => {
    for (const fileObj of files.filter(f=>f.status==='pending')) {
      setFiles(prev => prev.map(f => f.id===fileObj.id ? { ...f, status:'uploading', progress:10 } : f))
      try {
        const presignRes = await fetch(`/api/sessions/${session.id}/presign`, {
          method:'POST', headers:{ 'Content-Type':'application/json', Authorization:`Bearer ${accessToken}` },
          body:JSON.stringify({ file_name:fileObj.name, content_type:fileObj.file.type || 'application/octet-stream' })
        })
        const presignData = await presignRes.json()
        if (!presignRes.ok) throw new Error(presignData.error)
        const { upload_url, file_url } = presignData.data

        await fetch(upload_url, { method:'PUT', headers:{ 'Content-Type': fileObj.file.type }, body:fileObj.file })
        await fetch(`/api/sessions/${session.id}/submissions`, {
          method:'POST', headers:{ 'Content-Type':'application/json', Authorization:`Bearer ${accessToken}` },
          body:JSON.stringify({ file_url, file_key:fileObj.name, file_name:fileObj.name })
        })
        setFiles(prev => prev.map(f => f.id===fileObj.id ? { ...f, status:'done', progress:100 } : f))
      } catch (err) {
        setFiles(prev => prev.map(f => f.id===fileObj.id ? { ...f, status:'error', error:err.message } : f))
      }
    }
  }

  return (
    <div style={styles.modalOverlay}>
      <div style={{ ...styles.modal, background:'#C7EABB' }}>
        <button onClick={onClose} style={{ ...styles.modalBack, background:'rgb(162,203,139)' }}>← Back</button>
        <h2>Upload Files for {session.title}</h2>

        <div
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={e => { e.preventDefault(); setDragging(false); setFiles(prev=>[...prev,...Array.from(e.dataTransfer.files).map(file=>({id:Math.random().toString(36).slice(2),file,name:file.name,size:(file.size/1024).toFixed(1)+' KB',status:'pending',progress:0,error:null}))]) }}
          onClick={()=>fileInputRef.current.click()}
          style={{ border:`2px dashed ${dragging?'#16a34a':'#94a3b8'}`, borderRadius:16, padding:'48px 32px', textAlign:'center', background: dragging ? '#f0fdf4' : '#fff', cursor:'pointer', marginBottom:20 }}
        >
          <input ref={fileInputRef} type="file" multiple onChange={e=>setFiles(prev=>[...prev,...Array.from(e.target.files).map(file=>({id:Math.random().toString(36).slice(2),file,name:file.name,size:(file.size/1024).toFixed(1)+' KB',status:'pending',progress:0,error:null}))])} style={{ display:'none' }} />
          <Upload size={24} color="#16a34a" />
          <p style={{ marginTop:12 }}>Drag & drop files here or click to browse</p>
        </div>

        {files.map(f=>(
          <div key={f.id} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', background:'#fff', padding:12, borderRadius:10, marginBottom:8 }}>
            <div>
              <div>{f.name}</div>
              <div style={{ fontSize:11, color:'#64748b' }}>{f.size}</div>
              {f.status==='uploading' && <Loader size={16} color="#16a34a" />}
              {f.status==='error' && <span style={{ color:'#ef4444', fontSize:11 }}>{f.error}</span>}
            </div>
            <button onClick={()=>removeFile(f.id)} style={{ background:'none', border:'none', cursor:'pointer' }}><X size={15} /></button>
          </div>
        ))}

        {pendingCount > 0 && <button onClick={uploadAll} style={{ width:'100%', padding:12, borderRadius:10, border:'none', background:'rgb(132,177,121)', color:'#0f172a', fontWeight:600, cursor:'pointer' }}>Upload {pendingCount} file{pendingCount>1?'s':''}</button>}
      </div>
    </div>
  )
}

/* Styles */
const styles = {
  container: { width: '100vw', minHeight: '100vh', padding: 32, background: '#C7EABB', display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: "'Nunito', sans-serif", overflowY: 'auto' },
  header: { width: '100%', maxWidth: 1200, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  heading: { fontSize: 24, fontWeight: 700, color: '#0f172a', margin: 0 },
  subheading: { fontSize: 14, color: 'rgb(132,177,121)', margin: '4px 0 0' },
  newBtn: { display: 'flex', alignItems: 'center', gap: 6, padding: '10px 18px', borderRadius: 12, border: 'none', background: 'rgb(132,177,121)', color: '#fff', fontWeight: 600, cursor: 'pointer' },
  loader: { display: 'flex', justifyContent: 'center', padding: 60 },
  empty: { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 60, color: 'rgb(132,177,121)' },
  emptyTitle: { fontSize: 16, fontWeight: 700 },
  emptySub: { fontSize: 13, marginTop: 4 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16, width: '100%', maxWidth: 1200 },
  card: { background: '#fff', borderRadius: 16, padding: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column', transition: 'all 0.2s' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  iconCircle: { width: 40, height: 40, borderRadius: 12, background: 'rgba(132,177,121,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  status: { fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 999 },
  sessionTitle: { fontSize: 16, fontWeight: 700, color: '#0f172a', marginBottom: 4 },
  sessionInfo: { fontSize: 12, color: 'rgb(132,177,121)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 },
  cardActions: { display: 'flex', gap: 8, marginTop: 8 },
  uploadBtn: { flex: 1, padding: '8px', borderRadius: 10, border: '1px solid rgb(132,177,121)', background: '#fff', fontSize: 12, fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 },
  viewBtn: { flex: 1, padding: '8px', borderRadius: 10, border: 'none', background: 'rgb(132,177,121)', fontSize: 12, fontWeight: 600, cursor: 'pointer', color: '#fff' },
  date: { fontSize: 11, color: 'rgb(162,203,139)', marginTop: 8 },
  modalOverlay: { position:'fixed', top:0,left:0,width:'100vw',height:'100vh', background:'rgba(0,0,0,0.35)', display:'flex', justifyContent:'center', alignItems:'center', zIndex:999 },
  modal: { background:'#fff', borderRadius:16, padding:24, width:'90%', maxWidth:500, maxHeight:'90vh', overflowY:'auto', display:'flex', flexDirection:'column', gap:12 },
  modalBack: { alignSelf:'flex-start', padding:'6px 12px', borderRadius:10, border:'none', cursor:'pointer', fontWeight:600, marginBottom:12 },
  input: { padding:10, borderRadius:10, border:'1px solid #cbd5e1', marginBottom:12, width:'100%' },
  textarea: { padding:10, borderRadius:10, border:'1px solid #cbd5e1', marginBottom:12, width:'100%', minHeight:80 },
  createBtn: { padding:12, borderRadius:10, border:'none', background:'rgb(132,177,121)', fontWeight:600, cursor:'pointer', color:'#0f172a' }
}

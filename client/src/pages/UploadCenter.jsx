export default function UploadCenter({ session, onClose }) {
  const { accessToken } = useAuth()
  const [files, setFiles] = useState([])
  const [dragging, setDragging] = useState(false)
  const fileInputRef = useRef()

  // Handle file addition
  const addFiles = (newFiles) => {
    const fileObjects = newFiles.map(file => ({
      id: Math.random().toString(36).slice(2),
      file,
      name: file.name,
      size: (file.size / 1024).toFixed(1) + ' KB',
      status: 'pending',
      progress: 0,
      error: null
    }))
    setFiles(prev => [...prev, ...fileObjects])
  }

  const uploadFile = async (fileObj) => {
    setFiles(prev => prev.map(f => f.id === fileObj.id ? { ...f, status:'uploading', progress:10 } : f))
    try {
      // Step 1 — Get presigned URL
      const presignRes = await fetch(`/api/sessions/${session.id}/presign`, {
        method: 'POST',
        headers: { 'Content-Type':'application/json', Authorization:`Bearer ${accessToken}` },
        body: JSON.stringify({ file_name: fileObj.name, content_type: fileObj.file.type || 'application/octet-stream' })
      })
      const presignData = await presignRes.json()
      if (!presignRes.ok) throw new Error(presignData.error)
      const { upload_url, file_key, file_url } = presignData.data

      // Step 2 — Upload to storage
      const uploadRes = await fetch(upload_url, {
        method:'PUT',
        headers:{ 'Content-Type': fileObj.file.type || 'application/octet-stream' },
        body: fileObj.file
      })
      if (!uploadRes.ok) throw new Error('Upload failed')

      // Step 3 — Register submission
      const subRes = await fetch(`/api/sessions/${session.id}/submissions`, {
        method:'POST',
        headers:{ 'Content-Type':'application/json', Authorization:`Bearer ${accessToken}` },
        body: JSON.stringify({ file_url, file_key, file_name: fileObj.name })
      })
      const subData = await subRes.json()
      if (!subRes.ok) throw new Error(subData.error)

      setFiles(prev => prev.map(f => f.id===fileObj.id ? { ...f, status:'done', progress:100 } : f))
    } catch (err) {
      setFiles(prev => prev.map(f => f.id===fileObj.id ? { ...f, status:'error', error:err.message } : f))
    }
  }

  const uploadAll = () => files.filter(f=>f.status==='pending').forEach(uploadFile)

  return (
    <div style={{ minHeight:'100vh', padding:28, background:'#C7EABB', fontFamily:'Segoe UI, sans-serif' }}>
      
      {/* Back Button */}
      <button
        onClick={onClose}
        style={{
          marginBottom:20, padding:'8px 14px', borderRadius:10, border:'none',
          background:'rgb(162,203,139)', fontWeight:600, cursor:'pointer', color:'#0f172a'
        }}
      >
        ← Back
      </button>

      {/* Upload Center */}
      <UploadCenterInner files={files} setFiles={setFiles} dragging={dragging} setDragging={setDragging} fileInputRef={fileInputRef} uploadAll={uploadAll} />
    </div>
  )
}

function UploadCenterInner({ files, setFiles, dragging, setDragging, fileInputRef, uploadAll }) {
  const removeFile = (id) => setFiles(prev => prev.filter(f=>f.id!==id))
  const pendingCount = files.filter(f=>f.status==='pending').length
  const doneCount = files.filter(f=>f.status==='done').length

  return (
    <>
      {/* Drop Zone */}
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); setFiles(prev => [...prev, ...Array.from(e.dataTransfer.files).map(file => ({id:Math.random().toString(36).slice(2), file, name:file.name, size:(file.size/1024).toFixed(1)+' KB', status:'pending', progress:0, error:null}))]) }}
        onClick={()=>fileInputRef.current.click()}
        style={{ border:`2px dashed ${dragging?'#16a34a':'#94a3b8'}`, borderRadius:16, padding:'48px 32px', textAlign:'center', background: dragging ? '#f0fdf4' : '#fff', cursor:'pointer', marginBottom:20 }}
      >
        <input ref={fileInputRef} type="file" multiple onChange={e => setFiles(prev => [...prev, ...Array.from(e.target.files).map(file => ({id:Math.random().toString(36).slice(2), file, name:file.name, size:(file.size/1024).toFixed(1)+' KB', status:'pending', progress:0, error:null}))])} style={{ display:'none' }} />
        <Upload size={24} color="#16a34a" />
        <p style={{ marginTop:12 }}>Drag & drop files here or click to browse</p>
      </div>

      {/* File List */}
      {files.map(f => (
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

      {/* Upload All Button */}
      {pendingCount > 0 && (
        <button onClick={uploadAll} style={{ width:'100%', padding:12, borderRadius:10, border:'none', background:'rgb(132,177,121)', color:'#0f172a', fontWeight:600, cursor:'pointer' }}>
          Upload {pendingCount} file{pendingCount>1?'s':''}
        </button>
      )}
    </>
  )
}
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

  <div style={styles.header}>
    <div>
      <h1 style={styles.heading}>Sessions</h1>
      <p style={styles.subheading}>Manage your grading sessions</p>
    </div>
    <button style={styles.newBtn} onClick={() => setShowModal(true)}>
      <Plus size={16} /> New Session
    </button>
  </div>
</div>
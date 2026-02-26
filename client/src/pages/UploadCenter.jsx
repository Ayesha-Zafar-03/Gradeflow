import { useState, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import { Upload, FileText, CheckCircle, XCircle, Loader, X } from 'lucide-react'

const API = import.meta.env.VITE_API_BASE_URL

export default function UploadCenter({ sessionId, onUploadComplete }) {
  const { accessToken } = useAuth()
  const [files, setFiles] = useState([])
  const [dragging, setDragging] = useState(false)
  const fileInputRef = useRef()

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    const dropped = Array.from(e.dataTransfer.files)
    addFiles(dropped)
  }

  const handleFileSelect = (e) => {
    const selected = Array.from(e.target.files)
    addFiles(selected)
  }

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

  const removeFile = (id) => {
    setFiles(prev => prev.filter(f => f.id !== id))
  }

  const uploadFile = async (fileObj) => {
    setFiles(prev => prev.map(f =>
      f.id === fileObj.id ? { ...f, status: 'uploading', progress: 10 } : f
    ))

    try {
      // Step 1 — Get presigned URL
      const presignRes = await fetch(`${API}/sessions/${sessionId}/presign`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          file_name: fileObj.name,
          content_type: fileObj.file.type || 'application/octet-stream'
        })
      })

      const presignData = await presignRes.json()
      if (!presignRes.ok) throw new Error(presignData.error)

      const { upload_url, file_key, file_url } = presignData.data

      setFiles(prev => prev.map(f =>
        f.id === fileObj.id ? { ...f, progress: 40 } : f
      ))

      // Step 2 — Upload directly to Supabase
      const uploadRes = await fetch(upload_url, {
        method: 'PUT',
        headers: { 'Content-Type': fileObj.file.type || 'application/octet-stream' },
        body: fileObj.file
      })

      if (!uploadRes.ok) throw new Error('Upload to Supabase failed')

      setFiles(prev => prev.map(f =>
        f.id === fileObj.id ? { ...f, progress: 75 } : f
      ))

      // Step 3 — Register submission in database
      const subRes = await fetch(`${API}/sessions/${sessionId}/submissions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify({ file_url, file_key, file_name: fileObj.name })
      })

      const subData = await subRes.json()
      if (!subRes.ok) throw new Error(subData.error)

      setFiles(prev => prev.map(f =>
        f.id === fileObj.id ? { ...f, status: 'done', progress: 100 } : f
      ))

      if (onUploadComplete) onUploadComplete(subData.data)

    } catch (err) {
      setFiles(prev => prev.map(f =>
        f.id === fileObj.id ? { ...f, status: 'error', error: err.message } : f
      ))
    }
  }

  const uploadAll = () => {
    files.filter(f => f.status === 'pending').forEach(uploadFile)
  }

  const pendingCount = files.filter(f => f.status === 'pending').length
  const doneCount = files.filter(f => f.status === 'done').length

  return (
    <div style={{ fontFamily: "'Segoe UI', sans-serif" }}>

      {/* Drop Zone */}
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current.click()}
        style={{
          border: `2px dashed ${dragging ? '#16a34a' : '#e2e8f0'}`,
          borderRadius: 16,
          padding: '48px 32px',
          textAlign: 'center',
          background: dragging ? '#f0fdf4' : '#fafafa',
          cursor: 'pointer',
          transition: 'all 0.2s',
          marginBottom: 20
        }}
      >
        <input ref={fileInputRef} type="file" multiple accept=".pdf,.png,.jpg,.jpeg" onChange={handleFileSelect} style={{ display: 'none' }} />
        <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
          <Upload size={24} color="#16a34a" />
        </div>
        <p style={{ fontSize: 15, fontWeight: 600, color: '#0f172a', margin: '0 0 6px' }}>
          {dragging ? 'Drop files here!' : 'Drag & drop answer sheets here'}
        </p>
        <p style={{ fontSize: 12, color: '#94a3b8', margin: 0 }}>
          Supports PDF, PNG, JPG — Click to browse
        </p>
      </div>

      {/* File List */}
      {files.length > 0 && (
        <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #f1f5f9', overflow: 'hidden', marginBottom: 16 }}>
          {files.map(f => (
            <div key={f.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px', borderBottom: '1px solid #f8fafc' }}>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <FileText size={16} color="#16a34a" />
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{f.name}</div>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>{f.size}</div>
                {f.status === 'uploading' && (
                  <div style={{ marginTop: 6, height: 4, background: '#f1f5f9', borderRadius: 999, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${f.progress}%`, background: '#16a34a', borderRadius: 999, transition: 'width 0.3s' }}></div>
                  </div>
                )}
                {f.error && <div style={{ fontSize: 11, color: '#ef4444', marginTop: 4 }}>{f.error}</div>}
              </div>

              <div style={{ flexShrink: 0 }}>
                {f.status === 'pending' && <span style={{ fontSize: 11, color: '#94a3b8' }}>Pending</span>}
                {f.status === 'uploading' && <Loader size={16} color="#16a34a" />}
                {f.status === 'done' && <CheckCircle size={18} color="#22c55e" />}
                {f.status === 'error' && <XCircle size={18} color="#ef4444" />}
              </div>

              {f.status !== 'uploading' && (
                <button onClick={() => removeFile(f.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#cbd5e1', padding: 0 }}>
                  <X size={15} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Upload Button */}
      {pendingCount > 0 && (
        <button onClick={uploadAll} style={{
          width: '100%', padding: '12px', borderRadius: 10, border: 'none',
          background: 'linear-gradient(135deg, #16a34a, #15803d)',
          color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer'
        }}>
          Upload {pendingCount} file{pendingCount > 1 ? 's' : ''}
        </button>
      )}

      {doneCount > 0 && pendingCount === 0 && (
        <div style={{ textAlign: 'center', padding: '12px', background: '#f0fdf4', borderRadius: 10, color: '#16a34a', fontSize: 13, fontWeight: 600 }}>
          ✅ {doneCount} file{doneCount > 1 ? 's' : ''} uploaded successfully — Worker is processing...
        </div>
      )}
    </div>
  )
}
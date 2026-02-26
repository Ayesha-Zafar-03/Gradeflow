const express = require('express')
const router = express.Router()
const { protect } = require('../middleware/auth')
const { generatePresignedUrl, getPublicUrl } = require('../utils/supabase')
const { v4: uuidv4 } = require('uuid')
const {
  createSession,
  getSessions,
  getSessionById,
  createSubmission,
  deleteSubmission
} = require('../controllers/sessionController')

// Session routes
router.post('/', protect, createSession)
router.get('/', protect, getSessions)
router.get('/:id', protect, getSessionById)
router.post('/:id/submissions', protect, createSubmission)
router.post('/:id/presign', protect, async (req, res) => {
  const { file_name, content_type } = req.body
  if (!file_name || !content_type) {
    return res.status(400).json({ error: 'file_name and content_type are required.' })
  }
  try {
    const fileKey = `${req.params.id}/${uuidv4()}-${file_name}`
    const uploadUrl = await generatePresignedUrl(fileKey, content_type)
    const fileUrl = getPublicUrl(fileKey)
    res.json({ data: { upload_url: uploadUrl, file_key: fileKey, file_url: fileUrl } })
  } catch (err) {
    console.error('Presign error:', err.message)
    res.status(500).json({ error: 'Failed to generate upload URL.' })
  }
})

// Submission routes
const submissionRouter = express.Router()
submissionRouter.delete('/:id', protect, deleteSubmission)
const { overrideSubmission } = require('../controllers/sessionController')
submissionRouter.patch('/:id/override', protect, overrideSubmission)
const { getSessionReport, exportSessionCSV } = require('../controllers/sessionController')

router.get('/:id/report', protect, getSessionReport)
router.get('/:id/export-csv', protect, exportSessionCSV)
const { exportSessionPDF } = require('../controllers/sessionController')
router.get('/:id/export-pdf', protect, exportSessionPDF)
const { getAnalytics } = require('../controllers/sessionController')
router.get('/analytics', protect, getAnalytics)
module.exports = { sessionRouter: router, submissionRouter }

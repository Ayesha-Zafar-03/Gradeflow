const express = require('express')
const router = express.Router()
const { generatePresignedUrl, getPublicUrl } = require('../utils/supabase')
const { v4: uuidv4 } = require('uuid')

// POST /sessions/:id/presign
router.post('/:id/presign', async (req, res) => {
  console.log('Presign route hit! Session ID:', req.params.id)
  console.log('Body:', req.body)

  const { file_name, content_type } = req.body

  if (!file_name || !content_type) {
    return res.status(400).json({ error: 'file_name and content_type are required.' })
  }

  try {
    const fileKey = `${req.params.id}/${uuidv4()}-${file_name}`
    const uploadUrl = await generatePresignedUrl(fileKey, content_type)
    const fileUrl = getPublicUrl(fileKey)

    res.json({
      data: {
        upload_url: uploadUrl,
        file_key: fileKey,
        file_url: fileUrl,
      },
    })
  } catch (err) {
    console.error('Presign error:', err.message)
    res.status(500).json({ error: 'Failed to generate upload URL.' })
  }
})

module.exports = router
// server/routes/admin.js
const express = require('express')
const router = express.Router()
const jwt = require('jsonwebtoken')

// ─── Middleware: Verify Admin Token ───────────────────────────────────────────
const verifyAdmin = (req, res, next) => {
  const auth = req.headers.authorization
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided' })
  }
  const token = auth.split(' ')[1]
  try {
    const decoded = jwt.verify(token, process.env.ADMIN_SECRET)
    req.admin = decoded
    next()
  } catch {
    return res.status(403).json({ message: 'Invalid or expired token' })
  }
}

// ─── POST /api/admin/login ─────────────────────────────────────────────────
router.post('/login', (req, res) => {
  const { username, password } = req.body

  const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin'
  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123'
  const ADMIN_SECRET = process.env.ADMIN_SECRET || 'supersecretadminjwt'

  console.log('Body received:', req.body)
  console.log('Env vars:', process.env.ADMIN_USERNAME, process.env.ADMIN_PASSWORD)

  if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
    return res.status(401).json({ message: 'Invalid admin credentials' })
  }

  const token = jwt.sign(
    { username, role: 'admin' },
    ADMIN_SECRET,
    { expiresIn: '8h' }
  )

  return res.json({ token, message: 'Login successful' })
})

// ─── GET /api/admin/stats ──────────────────────────────────────────────────
router.get('/stats', verifyAdmin, async (req, res) => {
  try {
    // Import your User model — adjust path if needed
    const User = require('../models/User')
    const totalTeachers = await User.countDocuments()
    return res.json({ totalTeachers, totalAssessments: 0, activeTeachers: totalTeachers })
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching stats', error: err.message })
  }
})

// ─── GET /api/admin/teachers ───────────────────────────────────────────────
router.get('/teachers', verifyAdmin, async (req, res) => {
  try {
    const User = require('../models/User')
    const teachers = await User.find({}, '-password').sort({ createdAt: -1 })
    return res.json(teachers)
  } catch (err) {
    return res.status(500).json({ message: 'Error fetching teachers', error: err.message })
  }
})

// ─── DELETE /api/admin/teachers/:id ───────────────────────────────────────
router.delete('/teachers/:id', verifyAdmin, async (req, res) => {
  try {
    const User = require('../models/User')
    await User.findByIdAndDelete(req.params.id)
    return res.json({ message: 'Teacher deleted' })
  } catch (err) {
    return res.status(500).json({ message: 'Error deleting teacher', error: err.message })
  }
})

module.exports = router
// server/routes/admin.js
const db = require('../db/db')
const express = require('express')
const router = express.Router()
const jwt = require('jsonwebtoken')
const {
  getAdminStats, getUsers, getAllSessions, deleteUser, updateUserPlan
} = require('../controllers/adminController')
const { gradingQueue, addGradingJob } = require('../utils/queue')

const verifyAdmin = (req, res, next) => {
  const auth = req.headers.authorization
  if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({ message: 'No token provided' })
  const token = auth.split(' ')[1]
  try {
    const decoded = jwt.verify(token, process.env.ADMIN_SECRET || 'supersecretadminjwt')
    req.admin = decoded
    next()
  } catch {
    return res.status(403).json({ message: 'Invalid or expired token' })
  }
}

router.use((req, res, next) => {
  console.log(`ADMIN ROUTE HIT: ${req.method} ${req.path}`)
  next()
})

router.post('/login', (req, res) => {
  const { username, password } = req.body
  const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin'
  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123'
  const ADMIN_SECRET   = process.env.ADMIN_SECRET   || 'supersecretadminjwt'
  if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD)
    return res.status(401).json({ message: 'Invalid admin credentials' })
  const token = jwt.sign({ username, role: 'admin' }, ADMIN_SECRET, { expiresIn: '8h' })
  return res.json({ token, message: 'Login successful' })
})

// ── Stats & Users ──────────────────────────────────────────────────────────
router.get('/stats', verifyAdmin, getAdminStats)
router.get('/users', verifyAdmin, getUsers)
router.put('/users/:id/plan', verifyAdmin, updateUserPlan)

router.get('/users/:userId/sessions', verifyAdmin, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT s.*, u.full_name AS teacher_name, u.email AS teacher_email,
              COUNT(sub.id) AS submission_count
       FROM sessions s
       JOIN workspaces w ON s.workspace_id = w.id
       JOIN users u ON w.owner_user_id = u.id
       LEFT JOIN submissions sub ON sub.session_id = s.id
       WHERE w.owner_user_id = $1
       GROUP BY s.id, u.full_name, u.email
       ORDER BY s.created_at DESC`,
      [req.params.userId]
    )
    res.json({ data: result.rows })
  } catch (err) {
    console.error('Get user sessions error:', err.message)
    res.status(500).json({ error: 'Failed to fetch user sessions.' })
  }
})

// Delete user — cascade: submissions → sessions → workspaces → user
router.delete('/users/:id', verifyAdmin, async (req, res) => {
  const { id } = req.params
  try {
    await db.query(`
      DELETE FROM submissions
      WHERE session_id IN (
        SELECT s.id FROM sessions s
        JOIN workspaces w ON s.workspace_id = w.id
        WHERE w.owner_user_id = $1
      )`, [id])
    await db.query(`
      DELETE FROM sessions
      WHERE workspace_id IN (SELECT id FROM workspaces WHERE owner_user_id = $1)`, [id])
    await db.query(`DELETE FROM workspaces WHERE owner_user_id = $1`, [id])
    const result = await db.query(`DELETE FROM users WHERE id = $1 RETURNING id`, [id])
    if (result.rowCount === 0) return res.status(404).json({ error: 'User not found.' })
    res.json({ message: 'User and all their data deleted successfully.' })
  } catch (err) {
    console.error('Delete user error:', err.message)
    res.status(500).json({ error: `Failed to delete user: ${err.message}` })
  }
})

// ── Sessions ───────────────────────────────────────────────────────────────
router.get('/sessions', verifyAdmin, getAllSessions)

router.get('/sessions/:sessionId', verifyAdmin, async (req, res) => {
  try {
    const sessionRes = await db.query(
      `SELECT s.*, u.full_name AS teacher_name, u.email AS teacher_email
       FROM sessions s
       JOIN workspaces w ON s.workspace_id = w.id
       JOIN users u ON w.owner_user_id = u.id
       WHERE s.id = $1`, [req.params.sessionId]
    )
    if (sessionRes.rows.length === 0) return res.status(404).json({ error: 'Session not found.' })
    const subsRes = await db.query(
      `SELECT * FROM submissions WHERE session_id = $1 ORDER BY created_at DESC`,
      [req.params.sessionId]
    )
    res.json({ data: { session: sessionRes.rows[0], submissions: subsRes.rows } })
  } catch (err) {
    console.error('Get session detail error:', err.message)
    res.status(500).json({ error: 'Failed to fetch session.' })
  }
})

// Reprocess ALL submissions in a session — reset DB + re-queue each job
router.post('/sessions/:sessionId/reprocess', verifyAdmin, async (req, res) => {
  const { sessionId } = req.params
  try {
    const subsRes = await db.query(
      `SELECT id, file_url FROM submissions WHERE session_id = $1`, [sessionId]
    )
    if (subsRes.rows.length === 0)
      return res.status(404).json({ error: 'No submissions found for this session.' })

    // Reset all AI fields — preserve student_id, file_name, file_url
    await db.query(
      `UPDATE submissions
       SET status = 'queued',
           ai_score = NULL, ai_feedback = NULL, final_score = NULL,
           flag_status = NULL, override_reason = NULL,
           ocr_text = NULL, cleaned_text = NULL,
           error_message = NULL, graded_at = NULL
       WHERE session_id = $1`, [sessionId]
    )
    await db.query(`UPDATE sessions SET status = 'grading' WHERE id = $1`, [sessionId])

    // Re-queue every submission
    let queued = 0
    for (const sub of subsRes.rows) {
      try {
        await addGradingJob(sub.id, sessionId, sub.file_url)
        queued++
      } catch (qErr) {
        console.error(`Failed to queue submission ${sub.id}:`, qErr.message)
      }
    }

    res.json({ message: `Reprocessing ${queued} of ${subsRes.rows.length} submissions.`, count: queued })
  } catch (err) {
    console.error('Session reprocess error:', err.message)
    res.status(500).json({ error: `Failed to reprocess session: ${err.message}` })
  }
})

// Delete session — cascade: submissions → session
router.delete('/sessions/:sessionId', verifyAdmin, async (req, res) => {
  const { sessionId } = req.params
  try {
    await db.query(`DELETE FROM submissions WHERE session_id = $1`, [sessionId])
    const result = await db.query(`DELETE FROM sessions WHERE id = $1 RETURNING id`, [sessionId])
    if (result.rowCount === 0) return res.status(404).json({ error: 'Session not found.' })
    res.json({ message: 'Session and all submissions deleted.' })
  } catch (err) {
    console.error('Delete session error:', err.message)
    res.status(500).json({ error: `Failed to delete session: ${err.message}` })
  }
})

// ── Submissions ────────────────────────────────────────────────────────────

// Reprocess single submission — reset DB + re-queue job
router.post('/submissions/:submissionId/reprocess', verifyAdmin, async (req, res) => {
  const { submissionId } = req.params
  try {
    const subRes = await db.query(
      `SELECT id, session_id, file_url FROM submissions WHERE id = $1`, [submissionId]
    )
    if (subRes.rows.length === 0) return res.status(404).json({ error: 'Submission not found.' })
    const sub = subRes.rows[0]

    // Reset — preserve student_id, file_name, file_url
    await db.query(
      `UPDATE submissions
       SET status = 'queued',
           ai_score = NULL, ai_feedback = NULL, final_score = NULL,
           flag_status = NULL, override_reason = NULL,
           ocr_text = NULL, cleaned_text = NULL,
           error_message = NULL, graded_at = NULL
       WHERE id = $1`, [submissionId]
    )

    await addGradingJob(sub.id, sub.session_id, sub.file_url)
    res.json({ message: 'Submission queued for reprocessing.' })
  } catch (err) {
    console.error('Submission reprocess error:', err.message)
    res.status(500).json({ error: `Failed to reprocess submission: ${err.message}` })
  }
})

// Delete single submission
router.delete('/submissions/:submissionId', verifyAdmin, async (req, res) => {
  const { submissionId } = req.params
  try {
    const result = await db.query(
      `DELETE FROM submissions WHERE id = $1 RETURNING id`, [submissionId]
    )
    if (result.rowCount === 0) return res.status(404).json({ error: 'Submission not found.' })
    res.json({ message: 'Submission deleted.' })
  } catch (err) {
    console.error('Delete submission error:', err.message)
    res.status(500).json({ error: `Failed to delete submission: ${err.message}` })
  }
})

// ── Queue Health ───────────────────────────────────────────────────────────
router.get('/queue/stats', verifyAdmin, async (req, res) => {
  try {
    const [waiting, active, failed, completed, delayed] = await Promise.all([
      gradingQueue.getWaitingCount(),
      gradingQueue.getActiveCount(),
      gradingQueue.getFailedCount(),
      gradingQueue.getCompletedCount(),
      gradingQueue.getDelayedCount(),
    ])
    res.json({ data: { waiting, active, failed, completed, delayed } })
  } catch (err) {
    console.error('Queue stats error:', err.message)
    res.status(500).json({ error: 'Failed to fetch queue stats.' })
  }
})

router.get('/queue/failed', verifyAdmin, async (req, res) => {
  try {
    const jobs = await gradingQueue.getFailed(0, 49)
    const data = jobs.map(job => ({
      id:           job.id,
      submissionId: job.data?.submissionId,
      sessionId:    job.data?.sessionId,
      fileUrl:      job.data?.fileUrl,
      error:        job.failedReason || 'Unknown error',
      attempts:     job.attemptsMade,
      timestamp:    job.timestamp  ? new Date(job.timestamp).toISOString()  : null,
      finishedOn:   job.finishedOn ? new Date(job.finishedOn).toISOString() : null,
    }))
    res.json({ data })
  } catch (err) {
    console.error('Failed jobs error:', err.message)
    res.status(500).json({ error: 'Failed to fetch failed jobs.' })
  }
})

router.post('/queue/failed/retry-all', verifyAdmin, async (req, res) => {
  try {
    const jobs = await gradingQueue.getFailed(0, 999)
    await Promise.all(jobs.map(job => job.retry()))
    res.json({ message: `${jobs.length} job(s) queued for retry.` })
  } catch (err) {
    console.error('Retry all error:', err.message)
    res.status(500).json({ error: 'Failed to retry all jobs.' })
  }
})

router.post('/queue/failed/:jobId/retry', verifyAdmin, async (req, res) => {
  try {
    const job = await gradingQueue.getJob(req.params.jobId)
    if (!job) return res.status(404).json({ error: 'Job not found.' })
    await job.retry()
    res.json({ message: `Job ${req.params.jobId} queued for retry.` })
  } catch (err) {
    console.error('Retry job error:', err.message)
    res.status(500).json({ error: 'Failed to retry job.' })
  }
})

router.delete('/queue/failed', verifyAdmin, async (req, res) => {
  try {
    await gradingQueue.clean(0, 999, 'failed')
    res.json({ message: 'All failed jobs cleared.' })
  } catch (err) {
    console.error('Clear queue error:', err.message)
    res.status(500).json({ error: 'Failed to clear failed jobs.' })
  }
})

router.delete('/queue/failed/:jobId', verifyAdmin, async (req, res) => {
  try {
    const job = await gradingQueue.getJob(req.params.jobId)
    if (!job) return res.status(404).json({ error: 'Job not found.' })
    await job.remove()
    res.json({ message: `Job ${req.params.jobId} deleted.` })
  } catch (err) {
    console.error('Delete job error:', err.message)
    res.status(500).json({ error: 'Failed to delete job.' })
  }
})

module.exports = router
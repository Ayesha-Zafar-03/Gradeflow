const express = require('express')
const router = express.Router()
const { protectAdmin } = require('../middleware/auth')
const { gradingQueue } = require('../utils/queue')

// GET /api/admin/queue/stats
router.get('/stats', protectAdmin, async (req, res) => {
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

// GET /api/admin/queue/failed — list failed jobs with details
router.get('/failed', protectAdmin, async (req, res) => {
  try {
    const jobs = await gradingQueue.getFailed(0, 49)
    const data = jobs.map(job => ({
      id:           job.id,
      submissionId: job.data?.submissionId,
      sessionId:    job.data?.sessionId,
      fileUrl:      job.data?.fileUrl,
      error:        job.failedReason || 'Unknown error',
      attempts:     job.attemptsMade,
      timestamp:    job.timestamp ? new Date(job.timestamp).toISOString() : null,
      finishedOn:   job.finishedOn  ? new Date(job.finishedOn).toISOString()  : null,
    }))
    res.json({ data })
  } catch (err) {
    console.error('Get failed jobs error:', err.message)
    res.status(500).json({ error: 'Failed to fetch failed jobs.' })
  }
})

// GET /api/admin/queue/active
router.get('/active', protectAdmin, async (req, res) => {
  try {
    const jobs = await gradingQueue.getActive(0, 49)
    const data = jobs.map(job => ({
      id:           job.id,
      submissionId: job.data?.submissionId,
      sessionId:    job.data?.sessionId,
      attempts:     job.attemptsMade,
      timestamp:    job.timestamp ? new Date(job.timestamp).toISOString() : null,
    }))
    res.json({ data })
  } catch (err) {
    console.error('Get active jobs error:', err.message)
    res.status(500).json({ error: 'Failed to fetch active jobs.' })
  }
})

// GET /api/admin/queue/waiting
router.get('/waiting', protectAdmin, async (req, res) => {
  try {
    const jobs = await gradingQueue.getWaiting(0, 49)
    const data = jobs.map(job => ({
      id:           job.id,
      submissionId: job.data?.submissionId,
      sessionId:    job.data?.sessionId,
      timestamp:    job.timestamp ? new Date(job.timestamp).toISOString() : null,
    }))
    res.json({ data })
  } catch (err) {
    console.error('Get waiting jobs error:', err.message)
    res.status(500).json({ error: 'Failed to fetch waiting jobs.' })
  }
})

// POST /api/admin/queue/failed/:jobId/retry — retry a single failed job
router.post('/failed/:jobId/retry', protectAdmin, async (req, res) => {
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

// POST /api/admin/queue/failed/retry-all — retry ALL failed jobs
router.post('/failed/retry-all', protectAdmin, async (req, res) => {
  try {
    const jobs = await gradingQueue.getFailed(0, 999)
    await Promise.all(jobs.map(job => job.retry()))
    res.json({ message: `${jobs.length} job(s) queued for retry.` })
  } catch (err) {
    console.error('Retry all error:', err.message)
    res.status(500).json({ error: 'Failed to retry all jobs.' })
  }
})

// DELETE /api/admin/queue/failed/:jobId — delete a single failed job
router.delete('/failed/:jobId', protectAdmin, async (req, res) => {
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

// DELETE /api/admin/queue/failed — delete ALL failed jobs
router.delete('/failed', protectAdmin, async (req, res) => {
  try {
    await gradingQueue.clean(0, 999, 'failed')
    res.json({ message: 'All failed jobs cleared.' })
  } catch (err) {
    console.error('Clear failed jobs error:', err.message)
    res.status(500).json({ error: 'Failed to clear failed jobs.' })
  }
})

module.exports = router
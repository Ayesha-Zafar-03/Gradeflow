const { Queue } = require('bullmq')

const connection = {
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
}

const gradingQueue = new Queue('grading', { connection })

const addGradingJob = async (submissionId, sessionId, fileUrl) => {
  const job = await gradingQueue.add('grade-submission', {
    submissionId,
    sessionId,
    fileUrl,  // ✅ full Supabase URL instead of just filename
  }, {
    attempts: 3,
    backoff: { type: 'exponential', delay: 5000 }
  })

  console.log(`Job added to queue: ${job.id} for submission ${submissionId}`)
  return job
}

module.exports = { gradingQueue, addGradingJob }
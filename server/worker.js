require('dotenv').config()

const { Worker } = require('bullmq')
const { getFileBuffer } = require('./utils/supabase')
const { extractText, extractStudentId } = require('./utils/azure')
const { gradeSubmission } = require('./utils/groq')
const db = require('./db/db')
const { Resend } = require('resend')

const resend = new Resend(process.env.RESEND_API_KEY)

const connection = {
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
}

console.log('Worker started — waiting for jobs...')

// ─── Similarity Check ─────────────────────────────────────────────────────────
function buildNgrams(text, n = 3) {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean)
  const ngrams = new Set()
  for (let i = 0; i <= words.length - n; i++) {
    ngrams.add(words.slice(i, i + n).join(' '))
  }
  return ngrams
}

function jaccardSimilarity(setA, setB) {
  if (setA.size === 0 || setB.size === 0) return 0
  const intersection = new Set([...setA].filter(x => setB.has(x)))
  const union = new Set([...setA, ...setB])
  return intersection.size / union.size
}

async function runSimilarityCheck(submissionId, sessionId, cleanedText) {
  try {
    const others = await db.query(
      `SELECT id, cleaned_text FROM submissions
       WHERE session_id = $1 AND id != $2 AND cleaned_text IS NOT NULL`,
      [sessionId, submissionId]
    )

    if (others.rows.length === 0) {
      console.log('No other submissions to compare against.')
      return
    }

    const currentNgrams = buildNgrams(cleanedText)
    let highestSimilarity = 0
    let mostSimilarId = null

    for (const other of others.rows) {
      const otherNgrams = buildNgrams(other.cleaned_text)
      const similarity = jaccardSimilarity(currentNgrams, otherNgrams)
      if (similarity > highestSimilarity) {
        highestSimilarity = similarity
        mostSimilarId = other.id
      }
    }

    const similarityPercent = Math.round(highestSimilarity * 100)
    console.log(`Similarity check: ${similarityPercent}% match with submission ${mostSimilarId}`)

    if (similarityPercent > 80) {
      await db.query(
        `UPDATE submissions SET flag_status = $1 WHERE id = $2`,
        [`plagiarism_suspected:${similarityPercent}%_match_with_${mostSimilarId}`, submissionId]
      )
      console.log(`⚠ Flagged submission ${submissionId} for plagiarism (${similarityPercent}% match)`)
    } else {
      await db.query(
        `UPDATE submissions SET flag_status = $1 WHERE id = $2`,
        [null, submissionId]
      )
    }
  } catch (err) {
    console.error('Similarity check error:', err)
  }
}

// ─── Check if session is complete ─────────────────────────────────────────────
async function checkSessionComplete(sessionId) {
  try {
    const result = await db.query(
      `SELECT
         COUNT(*) as total,
         COUNT(*) FILTER (WHERE status IN ('review_required', 'completed', 'error')) as finished
       FROM submissions WHERE session_id = $1`,
      [sessionId]
    )

    const { total, finished } = result.rows[0]
    console.log(`Session ${sessionId}: ${finished}/${total} submissions finished`)

    if (parseInt(total) > 0 && parseInt(finished) === parseInt(total)) {
      await db.query(
        `UPDATE sessions SET status = 'completed' WHERE id = $1`,
        [sessionId]
      )
      console.log(`✅ Session ${sessionId} marked as completed`)
      return true
    }
    return false
  } catch (err) {
    console.error('Session completion check error:', err)
    return false
  }
}

// ─── Send email notification ───────────────────────────────────────────────────
async function sendCompletionEmail(sessionId) {
  try {
    const result = await db.query(
      `SELECT s.title, s.total_marks, u.email, u.full_name as name,
              COUNT(sub.id) as total_submissions,
              AVG(COALESCE(sub.final_score, sub.ai_score)) as avg_score,
              MAX(COALESCE(sub.final_score, sub.ai_score)) as highest,
              MIN(COALESCE(sub.final_score, sub.ai_score)) as lowest,
              COUNT(sub.id) FILTER (WHERE sub.flag_status IS NOT NULL) as flagged
       FROM sessions s
       JOIN workspaces w ON s.workspace_id = w.id
       JOIN users u ON w.owner_user_id = u.id
       LEFT JOIN submissions sub ON sub.session_id = s.id
       WHERE s.id = $1
       GROUP BY s.title, s.total_marks, u.email, u.full_name`,
      [sessionId]
    )

    if (result.rows.length === 0) return
    const data = result.rows[0]
    const avgScore = data.avg_score ? Math.round(parseFloat(data.avg_score)) : 0

    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev',
      to: data.email,
      subject: `Session "${data.title}" grading complete`,
      html: `<div style="font-family: 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; background: #f8fafc;">
        ...EMAIL TEMPLATE...
      </div>`
    })

    console.log(`📧 Completion email sent to ${data.email}`)
  } catch (err) {
    console.error('Email send error:', err)
  }
}

// ─── Main Worker ──────────────────────────────────────────────────────────────
const worker = new Worker('grading', async (job) => {
  // ✅ Use fileUrl (full Supabase URL) instead of fileKey (just filename)
  const { submissionId, sessionId, fileUrl } = job.data

  console.log(`Processing job ${job.id} for submission ${submissionId}`)
  console.log(`File URL: ${fileUrl}`)

  await db.query(
    `UPDATE submissions SET status = 'grading' WHERE id = $1`,
    [submissionId]
  )

  try {
    // Step 1 — Download file from Supabase
    // getFileBuffer now accepts full URL and extracts the path automatically
    console.log(`Downloading file from Supabase: ${fileUrl}`)
    let fileBuffer
    try {
      fileBuffer = await getFileBuffer(fileUrl)
    } catch (err) {
      throw new Error(`Supabase download failed: ${err.message}`)
    }

    // Step 2 — Azure CV OCR
    console.log('Running Azure CV OCR...')
    const ocrResult = await extractText(fileBuffer)
    if (!ocrResult.success) {
      throw new Error(`OCR failed: ${JSON.stringify(ocrResult)}`)
    }

    const text = ocrResult.text
    console.log(`OCR complete. ${ocrResult.wordCount} words, confidence: ${ocrResult.confidence}%`)

    // Step 3 — Clean text
    const cleanedText = text
      .replace(/\s+/g, ' ')
      .replace(/[^\w\s.,!?;:'"()-]/g, '')
      .trim()

    // Step 4 — Extract Student ID
    console.log('Extracting student ID...')
    let studentId
    try {
      studentId = await extractStudentId(text)
    } catch (err) {
      console.error('Student ID extraction failed:', err)
      studentId = null
    }
    console.log(`Student ID: ${studentId || 'Not found'}`)

    // Step 5 — Save OCR text + student ID
    await db.query(
      `UPDATE submissions SET ocr_text = $1, cleaned_text = $2, student_id = $3 WHERE id = $4`,
      [text, cleanedText, studentId, submissionId]
    )

    // Step 6 — Fetch session + rubric
    const sessionResult = await db.query(
      `SELECT s.*, r.criteria_json, r.title as rubric_title
       FROM sessions s
       LEFT JOIN rubrics r ON r.id = s.rubric_id
       WHERE s.id = $1`,
      [sessionId]
    )
    const session = sessionResult.rows[0]
    const rubric = session?.rubric_text || (session?.criteria_json ? JSON.stringify(session.criteria_json) : null) || 'Grade this answer based on accuracy, clarity, and completeness.'
    const totalMarks = session?.total_marks || 100

    // Step 7 — AI grading
    console.log('Running AI grading...')
    const gradingResult = await gradeSubmission(cleanedText, rubric, totalMarks)
    console.log(`AI grading complete. Score: ${gradingResult.score}/${totalMarks}`)

    await db.query(
      `UPDATE submissions 
       SET ai_score = $1,
           ai_feedback = $2,
           final_score = $1,
           status = 'review_required',
           graded_at = NOW()
       WHERE id = $3`,
      [gradingResult.score, JSON.stringify(gradingResult), submissionId]
    )

    // Step 8 — Similarity check
    console.log('Running similarity check...')
    await runSimilarityCheck(submissionId, sessionId, cleanedText)

    // Step 9 — Check session completion
    const sessionComplete = await checkSessionComplete(sessionId)
    if (sessionComplete) {
      await sendCompletionEmail(sessionId)
    }

    console.log(`✅ Job ${job.id} completed for submission ${submissionId}`)
    return { success: true, submissionId, score: gradingResult.score }

  } catch (err) {
    console.error(`Processing failed for submission ${submissionId}:`, err.message)
    await db.query(
      `UPDATE submissions SET status = 'error', error_message = $1 WHERE id = $2`,
      [err.message || JSON.stringify(err), submissionId]
    )
    throw err
  }
}, { connection })

worker.on('completed', (job, result) => {
  console.log(`✅ Job ${job.id} completed — Score: ${result?.score}`)
})

worker.on('failed', (job, err) => {
  console.error(`❌ Job ${job.id} failed:`, err.message)
})
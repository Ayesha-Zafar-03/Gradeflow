require('dotenv').config()
const { Worker } = require('bullmq')
const { createWorker } = require('tesseract.js')
const { getFileBuffer } = require('./utils/supabase')
const { gradeSubmission } = require('./utils/groq')
const db = require('./db/db')
const { Resend } = require('resend')

const resend = new Resend(process.env.RESEND_API_KEY)

const connection = {
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
}

console.log('Worker started — waiting for jobs...')

// ─── Job 7: Similarity Check ─────────────────────────────────────────────────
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
    console.error('Similarity check error:', err.message)
  }
}

// ─── Job 9: Check if session is complete ─────────────────────────────────────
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
    console.error('Session completion check error:', err.message)
    return false
  }
}

// ─── Job 10: Send email notification ─────────────────────────────────────────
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
      html: `
        <div style="font-family: 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; background: #f8fafc;">
          <div style="background: #fff; border-radius: 16px; padding: 32px; box-shadow: 0 2px 8px rgba(0,0,0,0.06);">
            <div style="text-align: center; margin-bottom: 28px;">
              <h1 style="font-size: 22px; font-weight: 800; color: #0f172a; margin: 0;">Grading Complete!</h1>
              <p style="color: #94a3b8; font-size: 14px; margin-top: 6px;">
                Hi ${data.name || 'Teacher'}, your session has been fully graded.
              </p>
            </div>
            <div style="background: #f1f5f9; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
              <h2 style="font-size: 16px; font-weight: 700; color: #0f172a; margin: 0 0 16px 0;">
                ${data.title}
              </h2>
              <div style="display: flex; flex-direction: column; gap: 10px;">
                <div style="display: flex; justify-content: space-between;">
                  <span style="color: #64748b; font-size: 13px;">Total Submissions</span>
                  <span style="font-weight: 700; color: #0f172a; font-size: 13px;">${data.total_submissions}</span>
                </div>
                <div style="display: flex; justify-content: space-between;">
                  <span style="color: #64748b; font-size: 13px;">Class Average</span>
                  <span style="font-weight: 700; color: #6366f1; font-size: 13px;">${avgScore}/${data.total_marks || 100}</span>
                </div>
                <div style="display: flex; justify-content: space-between;">
                  <span style="color: #64748b; font-size: 13px;">Highest Score</span>
                  <span style="font-weight: 700; color: #16a34a; font-size: 13px;">${data.highest || 0}/${data.total_marks || 100}</span>
                </div>
                <div style="display: flex; justify-content: space-between;">
                  <span style="color: #64748b; font-size: 13px;">Lowest Score</span>
                  <span style="font-weight: 700; color: #ef4444; font-size: 13px;">${data.lowest || 0}/${data.total_marks || 100}</span>
                </div>
                ${parseInt(data.flagged) > 0 ? `
                <div style="display: flex; justify-content: space-between; background: #fff7ed; padding: 8px 12px; border-radius: 8px; margin-top: 4px;">
                  <span style="color: #f59e0b; font-size: 13px; font-weight: 600;">Flagged for Plagiarism</span>
                  <span style="font-weight: 700; color: #f59e0b; font-size: 13px;">${data.flagged} submission(s)</span>
                </div>` : ''}
              </div>
            </div>
            <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/dashboard/sessions"
               style="display: block; text-align: center; background: #0f172a; color: #fff;
                      padding: 14px 24px; border-radius: 10px; text-decoration: none;
                      font-size: 14px; font-weight: 600;">
              View Full Results
            </a>
            <p style="text-align: center; color: #cbd5e1; font-size: 12px; margin-top: 20px;">
              Teacher CRM · Automated Grading Platform
            </p>
          </div>
        </div>
      `
    })

    console.log(`📧 Completion email sent to ${data.email}`)
  } catch (err) {
    console.error('Email send error:', err.message)
  }
}

// ─── Main Worker ──────────────────────────────────────────────────────────────
const worker = new Worker('grading', async (job) => {
  const { submissionId, sessionId, fileKey } = job.data

  console.log(`Processing job ${job.id} for submission ${submissionId}`)

  await db.query(
    `UPDATE submissions SET status = 'grading' WHERE id = $1`,
    [submissionId]
  )

  try {
    // Step 2 — Download file from Supabase
    console.log(`Downloading file from Supabase: ${fileKey}`)
    const fileBuffer = await getFileBuffer(fileKey)

    // Step 3 — Handle PDF vs Image
    let imageBuffer = fileBuffer
    if (fileKey.toLowerCase().endsWith('.pdf')) {
      console.log('Converting PDF to image...')
      const { pdf } = await import('pdf-to-img')
      const pages = []
      for await (const page of await pdf(fileBuffer, { scale: 2 })) {
        pages.push(page)
        break
      }
      imageBuffer = pages[0]
      console.log('PDF converted to image successfully')
    }

    // Step 4 — Run Tesseract OCR
    console.log('Running OCR...')
    const ocrWorker = await createWorker('eng')
    const { data: { text } } = await ocrWorker.recognize(imageBuffer)
    await ocrWorker.terminate()
    console.log(`OCR complete. Extracted ${text.length} characters`)

    // Step 5 — Clean text
    const cleanedText = text
      .replace(/\s+/g, ' ')
      .replace(/[^\w\s.,!?;:'"()-]/g, '')
      .trim()

    // Step 6 — Save OCR text
    await db.query(
      `UPDATE submissions SET ocr_text = $1, cleaned_text = $2 WHERE id = $3`,
      [text, cleanedText, submissionId]
    )

    // Step 7 — Get rubric + total_marks from session
    console.log(`Fetching rubric for session ${sessionId}...`)
    const sessionResult = await db.query(
      `SELECT s.*, r.criteria_json, r.title as rubric_title
       FROM sessions s
       LEFT JOIN rubrics r ON r.id = s.rubric_id
       WHERE s.id = $1`,
      [sessionId]
    )
    const session = sessionResult.rows[0]
    const rubric = session?.rubric_text
      || (session?.criteria_json ? JSON.stringify(session.criteria_json) : null)
      || 'Grade this answer based on accuracy, clarity, and completeness.'
    const totalMarks = session?.total_marks || 100

    // Step 8 — Run Groq AI grading
    console.log('Running AI grading...')
    const gradingResult = await gradeSubmission(cleanedText, rubric, totalMarks)
    console.log(`AI grading complete. Score: ${gradingResult.score}/${totalMarks}`)

    // Step 9 — Save AI results + final_score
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

    // Step 10 — Similarity check
    console.log('Running similarity check...')
    await runSimilarityCheck(submissionId, sessionId, cleanedText)

    // Step 11 — Check if session is fully complete
    const sessionComplete = await checkSessionComplete(sessionId)

    // Step 12 — Send email if session complete
    if (sessionComplete) {
      await sendCompletionEmail(sessionId)
    }

    console.log(`Job ${job.id} completed for submission ${submissionId}`)
    return { success: true, submissionId, score: gradingResult.score }

  } catch (err) {
    console.error(`Processing failed for submission ${submissionId}:`, err.message)
    await db.query(
      `UPDATE submissions SET status = 'error', error_message = $1 WHERE id = $2`,
      [err.message, submissionId]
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
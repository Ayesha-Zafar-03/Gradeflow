const bcrypt = require('bcrypt')
const pool = require('../db/db')
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/jwt')
const { sendOTPEmail } = require('../utils/email')
const { z } = require('zod')

// Generate 6-digit OTP
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString()

// ─── SIGNUP ───────────────────────────────────────────────
const signup = async (req, res) => {
  const schema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
    full_name: z.string().min(1),
    school_name: z.string().optional(),
  })

  const result = schema.safeParse(req.body)
  if (!result.success) {
    return res.status(400).json({ error: result.error.errors[0].message })
  }

  const { email, password, full_name, school_name } = result.data

  try {
    // Check if email already exists
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email])
    if (existing.rows.length > 0) {
      return res.status(400).json({ error: 'Email already registered.' })
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, 10)


    // Generate OTP
    const otp = generateOTP()
    const otp_expires = new Date(Date.now() + 10 * 60 * 1000) // 10 mins

    // Create user
    const userResult = await pool.query(
      `INSERT INTO users (email, password_hash, full_name, otp_code, otp_expires_at)
       VALUES ($1, $2, $3, $4, $5) RETURNING id, email, full_name`,
      [email, password_hash, full_name, otp, otp_expires]
    )
    const user = userResult.rows[0]

    // Create workspace
    const workspaceName = school_name || `${full_name}'s Workspace`
    const workspaceResult = await pool.query(
      `INSERT INTO workspaces (owner_user_id, name) VALUES ($1, $2) RETURNING id, name`,
      [user.id, workspaceName]
    )
    const workspace = workspaceResult.rows[0]

    // Send OTP email
    await sendOTPEmail(email, otp)

    // Generate tokens
    const access_token = generateAccessToken(user.id)
    const refresh_token = generateRefreshToken(user.id)

    res.status(201).json({
      data: { user, workspace, access_token, refresh_token },
    })
  } catch (err) {
    console.error('Signup error:', err.message)
    res.status(500).json({ error: 'Internal server error.' })
  }
}

// ─── VERIFY EMAIL ─────────────────────────────────────────
const verifyEmail = async (req, res) => {
  const schema = z.object({
    email: z.string().email(),
    otp: z.string().length(6),
  })

  const result = schema.safeParse(req.body)
  if (!result.success) {
    return res.status(400).json({ error: result.error.errors[0].message })
  }

  const { email, otp } = result.data

  try {
    const userResult = await pool.query(
      'SELECT id, otp_code, otp_expires_at FROM users WHERE email = $1',
      [email]
    )

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found.' })
    }

    const user = userResult.rows[0]

    if (user.otp_code !== otp) {
      return res.status(400).json({ error: 'Invalid OTP.' })
    }

    if (new Date() > new Date(user.otp_expires_at)) {
      return res.status(400).json({ error: 'OTP has expired.' })
    }

    // Mark verified and clear OTP
    await pool.query(
      'UPDATE users SET is_email_verified = true, otp_code = null, otp_expires_at = null WHERE id = $1',
      [user.id]
    )

    res.json({ message: 'Email verified successfully.' })
  } catch (err) {
    console.error('Verify email error:', err.message)
    res.status(500).json({ error: 'Internal server error.' })
  }
}

// ─── LOGIN ────────────────────────────────────────────────
const login = async (req, res) => {
  const schema = z.object({
    email: z.string().email(),
    password: z.string().min(1),
  })

  const result = schema.safeParse(req.body)
  if (!result.success) {
    return res.status(400).json({ error: result.error.errors[0].message })
  }

  const { email, password } = result.data

  try {
    const userResult = await pool.query('SELECT * FROM users WHERE email = $1', [email])

    if (userResult.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password.' })
    }

    const user = userResult.rows[0]

    const passwordMatch = await bcrypt.compare(password, user.password_hash)
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' })
    }

    if (!user.is_email_verified) {
      return res.status(401).json({ error: 'Please verify your email first.' })
    }

    const access_token = generateAccessToken(user.id)
    const refresh_token = generateRefreshToken(user.id)

    res.json({
      data: {
        access_token,
        refresh_token,
        user: {
          id: user.id,
          email: user.email,
          full_name: user.full_name,
          plan: user.plan,
        },
      },
    })
  } catch (err) {
    console.error('Login error:', err.message)
    res.status(500).json({ error: 'Internal server error.' })
  }
}

// ─── REFRESH TOKEN ────────────────────────────────────────
const refresh = async (req, res) => {
  const { refresh_token } = req.body

  if (!refresh_token) {
    return res.status(400).json({ error: 'Refresh token required.' })
  }

  try {
    const decoded = verifyRefreshToken(refresh_token)
    const access_token = generateAccessToken(decoded.userId)
    res.json({ data: { access_token } })
  } catch (err) {
    res.status(401).json({ error: 'Invalid or expired refresh token.' })
  }
}

// ─── LOGOUT ───────────────────────────────────────────────
const logout = async (req, res) => {
  // With JWT, logout is handled client-side by deleting the token
  res.json({ message: 'Logged out successfully.' })
}

module.exports = { signup, verifyEmail, login, refresh, logout }
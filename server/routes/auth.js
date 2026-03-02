const express = require('express')
const router = express.Router()
const rateLimit = require('express-rate-limit')
const { signup, verifyEmail, login, refresh, logout, resendOtp } = require('../controllers/authController')


// Rate limit login — max 10 attempts per 15 minutes
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'Too many login attempts. Try again in 15 minutes.' },
})

router.post('/signup', signup)
router.post('/verify-email', verifyEmail)
router.post('/login', loginLimiter, login)
router.post('/resend-otp', resendOtp)
router.post('/refresh', refresh)
router.post('/logout', logout)

module.exports = router
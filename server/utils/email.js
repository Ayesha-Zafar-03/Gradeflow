const { Resend } = require('resend')
require('dotenv').config()

const resend = new Resend(process.env.RESEND_API_KEY)

const sendOTPEmail = async (email, otp) => {
  await resend.emails.send({
    from: 'Teacher CRM <onboarding@resend.dev>',
    to: email,
    subject: 'Verify your email',
    html: `
      <div style="font-family: sans-serif; max-width: 400px; margin: 0 auto;">
        <h2>Email Verification</h2>
        <p>Your verification code is:</p>
        <h1 style="letter-spacing: 8px; color: #1E3A5F;">${otp}</h1>
        <p>This code expires in 10 minutes.</p>
      </div>
    `,
  })
}

module.exports = { sendOTPEmail }
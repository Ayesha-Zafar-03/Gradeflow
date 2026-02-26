const express = require('express')
const cors = require('cors')
require('dotenv').config()

const authRoutes = require('./routes/auth')
const { sessionRouter, submissionRouter } = require('./routes/sessions')

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

// Routes
app.use('/auth', authRoutes)
app.use('/sessions', sessionRouter)
app.use('/submissions', submissionRouter)

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'Teacher Assessment CRM API is running' })
})

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found.' })
})

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
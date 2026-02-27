const express = require('express')
const cors = require('cors')
require('dotenv').config({ path: require('path').resolve(__dirname, '.env') })

const authRoutes = require('./routes/auth')
const { sessionRouter, submissionRouter } = require('./routes/sessions')
const adminRoutes = require('./routes/admin')

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

// Routes
app.use('/auth', authRoutes)
app.use('/sessions', sessionRouter)
app.use('/submissions', submissionRouter)
app.use('/admin', adminRoutes)

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'Teacher Assessment CRM API is running' })
})
app.post('/admin-test', (req, res) => {
  res.json({ message: 'admin route works!' })
})

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found.' })
})

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
  console.log(`Admin login: http://localhost:${PORT}/admin/login`)
})
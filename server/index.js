const express = require('express')
const cors = require('cors')
require('dotenv').config()

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

app.get('/', (req, res) => {
  res.json({ message: 'Teacher Assessment CRM API is running' })
})

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import { connectDatabase } from './config/db.js'
import authRoutes from './routes/authRoutes.js'
import courseRoutes from './routes/courseRoutes.js'
import dataRoutes from './routes/dataRoutes.js'
import enrollmentRoutes from './routes/enrollmentRoutes.js'
import paymentRoutes from './routes/paymentRoutes.js'

const app = express()

app.use(
  cors({
    origin: process.env.CLIENT_URL?.split(',').map((origin) => origin.trim()) || '*',
  }),
)
app.use(express.json({ limit: '5mb' }))

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', database: 'connected' })
})

app.use('/api/auth', authRoutes)
app.use('/api/courses', courseRoutes)
app.use('/api/data', dataRoutes)
app.use('/api/enrollments', enrollmentRoutes)
app.use('/api/payments', paymentRoutes)

const port = Number(process.env.PORT) || 5000

connectDatabase()
  .then(() => {
    app.listen(port, () => {
      console.log(`EduManage payment server listening on port ${port}`)
    })
  })
  .catch((error) => {
    console.error('Database connection failed:', error.message)
    process.exit(1)
  })

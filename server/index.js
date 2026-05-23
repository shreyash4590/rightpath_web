import 'dotenv/config'
import express from 'express'
import cors    from 'cors'

import incidentRoutes from './routes/incidents.js'
import weatherRoutes  from './routes/weather.js'
import alertRoutes    from './routes/alerts.js'

const app  = express()
const PORT = process.env.PORT || 5000

// ── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000' }))
app.use(express.json())

// ── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/incidents', incidentRoutes)
app.use('/api/weather',   weatherRoutes)
app.use('/api/alerts',    alertRoutes)

// Health check — used by Render.com to verify the server is alive
app.get('/health', (_req, res) => res.json({ status: 'ok', app: 'rightpath-server' }))

// 404 handler
app.use((_req, res) => res.status(404).json({ error: 'Route not found' }))

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('[Server error]', err)
  res.status(500).json({ error: 'Internal server error' })
})

app.listen(PORT, () => {
  console.log(`✅ RightPath server running on http://localhost:${PORT}`)
})

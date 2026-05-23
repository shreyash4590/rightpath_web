import { Router } from 'express'

const router  = Router()
const API_KEY = process.env.OPENWEATHER_API_KEY
const BASE    = 'https://api.openweathermap.org/data/2.5'

/**
 * GET /api/weather/:city
 * Proxies OpenWeatherMap so the API key never reaches the browser.
 * The client weatherService.js can also call OpenWeather directly using the
 * VITE_ env var — this server route is the secure alternative for production.
 */
router.get('/:city', async (req, res) => {
  const city = req.params.city
  if (!API_KEY) return res.status(503).json({ error: 'Weather API key not configured' })

  try {
    const response = await fetch(
      `${BASE}/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`
    )
    if (!response.ok) throw new Error(`OpenWeather returned ${response.status}`)
    const data = await response.json()
    res.json(data)
  } catch (err) {
    console.error('[weather route]', err)
    res.status(502).json({ error: 'Could not fetch weather data' })
  }
})

export default router

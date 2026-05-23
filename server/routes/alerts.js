import { Router } from 'express'

const router  = Router()
const API_KEY = process.env.GEMINI_API_KEY
const GEMINI_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent'

/**
 * POST /api/alerts/generate
 * Body: { incident: object, weather: object }
 * Returns: { message: string }
 *
 * Calling Gemini from the server keeps the API key out of the browser.
 * This is the production-safe version — the client aiService.js has a
 * fallback that calls Gemini directly using a VITE_ key for development.
 */
router.post('/generate', async (req, res) => {
  const { incident, weather } = req.body
  if (!incident) return res.status(400).json({ error: 'incident is required' })

  if (!API_KEY) {
    // Graceful fallback — always return something
    return res.json({ message: buildFallback(incident, weather) })
  }

  const prompt = `
You are a traffic alert assistant for Indian roads.
Write a SHORT (2 sentences max), clear, and helpful alert for commuters.
Use simple English that anyone can understand.

Incident: ${incident.type?.replace(/_/g, ' ')} at ${incident.locationName}
Description: ${incident.description || 'none'}
Confirmed by: ${incident.upvotes} people
Weather: ${weather?.description ?? 'unknown'}, Rain: ${weather?.isRaining ? 'yes' : 'no'}

Respond with only the alert message — no greeting, no explanation.
  `.trim()

  try {
    const response = await fetch(`${GEMINI_URL}?key=${API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { maxOutputTokens: 120, temperature: 0.4 },
      }),
    })

    if (!response.ok) throw new Error(`Gemini ${response.status}`)
    const data    = await response.json()
    const message = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim()
    res.json({ message: message || buildFallback(incident, weather) })
  } catch (err) {
    console.error('[alerts/generate]', err)
    res.json({ message: buildFallback(incident, weather) })
  }
})

function buildFallback(incident, weather) {
  const type = incident.type?.replace(/_/g, ' ') ?? 'incident'
  const loc  = incident.locationName ?? 'your route'
  const rain = weather?.isRaining ? ' Rain is making conditions worse.' : ''
  return `${type} reported near ${loc}.${rain} Please drive carefully and allow extra time.`
}

export default router

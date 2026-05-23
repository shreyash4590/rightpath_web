const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY
const GEMINI_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent'

/**
 * Ask Gemini to generate a clear, actionable alert message for a traffic incident.
 * Falls back gracefully if API is unavailable or quota exceeded.
 *
 * @param {object} incident — the incident object from Firestore
 * @param {object} weather  — current weather from weatherService
 * @returns {Promise<string>} human-friendly alert text
 */
export async function generateAlertMessage(incident, weather) {
  if (!GEMINI_API_KEY) return buildFallbackMessage(incident, weather)

  const prompt = `
You are a traffic alert assistant for Indian roads. 
Write a SHORT (2 sentences max), clear, and helpful alert message for commuters.
Keep it simple — many users have basic literacy level.

Incident details:
- Type: ${incident.type.replace(/_/g, ' ')}
- Location: ${incident.locationName}
- Description: ${incident.description || 'No additional details'}
- Reported: ${incident.upvotes} people confirmed this

Current weather in the area:
- Condition: ${weather?.description ?? 'Unknown'}
- Rain: ${weather?.isRaining ? 'Yes' : 'No'}

Write only the alert message. No greeting, no explanation. Use simple English.
  `.trim()

  try {
    const res = await fetch(`${GEMINI_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { maxOutputTokens: 120, temperature: 0.4 },
      }),
    })

    if (!res.ok) throw new Error('Gemini API failed')
    const data = await res.json()
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text
    return text?.trim() ?? buildFallbackMessage(incident, weather)
  } catch {
    // Never crash the app over AI — fall back to a rule-based message
    return buildFallbackMessage(incident, weather)
  }
}

/**
 * Rule-based fallback so alerts always show even without Gemini.
 */
function buildFallbackMessage(incident, weather) {
  const typeLabel = incident.type.replace(/_/g, ' ')
  const base = `${typeLabel} reported near ${incident.locationName}.`
  const weatherNote = weather?.isRaining
    ? ' Rain is making conditions worse — allow extra travel time.'
    : ' Please drive carefully and consider an alternate route.'
  return base + weatherNote
}

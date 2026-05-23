import { Router } from 'express'

const router = Router()

/**
 * POST /api/incidents
 * Server-side validation layer before writing to Firestore.
 * The client also writes directly via the Firebase SDK for real-time updates —
 * this endpoint is used when you need server-side processing (e.g. spam filter,
 * AI moderation, or sending FCM notifications to nearby users).
 */
router.post('/', async (req, res) => {
  const { type, locationName, description, coordinates, reporterName } = req.body

  // Basic validation
  if (!type || !locationName || !coordinates?.lat || !coordinates?.lng) {
    return res.status(400).json({ error: 'type, locationName, and coordinates are required' })
  }

  const VALID_TYPES = [
    'heavy_traffic', 'accident', 'road_blocked',
    'waterlogging', 'pothole', 'landslide',
  ]
  if (!VALID_TYPES.includes(type)) {
    return res.status(400).json({ error: 'Invalid incident type' })
  }

  // At this point you could:
  // 1. Run AI moderation on the description
  // 2. Send FCM push to nearby users (add Firebase Admin SDK call here)
  // 3. Log to analytics

  // For now: acknowledge and let the client's Firestore SDK do the write
  res.json({ success: true, message: 'Incident validated and accepted' })
})

export default router

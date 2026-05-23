import {
  collection,
  addDoc,
  getDocs,
  onSnapshot,
  query,
  orderBy,
  where,
  serverTimestamp,
  updateDoc,
  doc,
  increment,
} from 'firebase/firestore'
import { db } from './firebase'

const INCIDENTS_COLLECTION = 'incidents'

/**
 * Incident type definitions — used across the whole app.
 * Centralising here means changing a label only needs one edit.
 */
export const INCIDENT_TYPES = [
  { value: 'heavy_traffic',  label: 'Heavy Traffic',    emoji: '🚦', severity: 'warning' },
  { value: 'accident',       label: 'Accident',          emoji: '🚨', severity: 'danger'  },
  { value: 'road_blocked',   label: 'Road Blocked',      emoji: '🚧', severity: 'danger'  },
  { value: 'waterlogging',   label: 'Waterlogging',      emoji: '🌊', severity: 'warning' },
  { value: 'pothole',        label: 'Pothole / Damage',  emoji: '⚠️',  severity: 'warning' },
  { value: 'landslide',      label: 'Landslide',         emoji: '⛰️',  severity: 'danger'  },
]

/**
 * Post a new incident reported by a community user.
 * @param {object} incidentData
 * @returns {Promise<string>} the new document ID
 */
export async function reportIncident({ type, description, lat, lng, locationName, reporterName }) {
  const docRef = await addDoc(collection(db, INCIDENTS_COLLECTION), {
    type,
    description: description?.trim() || '',
    locationName: locationName?.trim() || 'Unknown location',
    reporterName: reporterName?.trim() || 'Anonymous',
    coordinates: { lat, lng },
    upvotes: 0,
    isActive: true,
    createdAt: serverTimestamp(),
  })
  return docRef.id
}

/**
 * Real-time listener for all active incidents.
 * Calls `callback` every time Firestore updates.
 * @param {function} callback — receives array of incident objects
 * @returns unsubscribe function — call it to stop listening
 */
export function subscribeToActiveIncidents(callback) {
  const q = query(
    collection(db, INCIDENTS_COLLECTION),
    where('isActive', '==', true),
    orderBy('createdAt', 'desc')
  )
  return onSnapshot(q, (snapshot) => {
    const incidents = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      // Convert Firestore Timestamp to JS Date for easier display
      createdAt: doc.data().createdAt?.toDate() ?? new Date(),
    }))
    callback(incidents)
  })
}

/**
 * Upvote an incident (confirms it is real and ongoing).
 * Uses atomic increment so concurrent votes don't conflict.
 */
export async function upvoteIncident(incidentId) {
  await updateDoc(doc(db, INCIDENTS_COLLECTION, incidentId), {
    upvotes: increment(1),
  })
}

/**
 * Mark an incident as resolved / no longer active.
 */
export async function resolveIncident(incidentId) {
  await updateDoc(doc(db, INCIDENTS_COLLECTION, incidentId), {
    isActive: false,
  })
}

/**
 * Helper — return the config object for a given incident type value.
 */
export function getIncidentTypeConfig(typeValue) {
  return INCIDENT_TYPES.find((t) => t.value === typeValue) ?? INCIDENT_TYPES[0]
}

/**
 * Helper — human-readable time ago string (e.g. "5 min ago").
 */
export function timeAgo(date) {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000)
  if (seconds < 60)  return 'Just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hr ago`
  return `${Math.floor(seconds / 86400)} days ago`
}

import { getIncidentTypeConfig, timeAgo, upvoteIncident } from '../services/incidentService'
import { useState } from 'react'
import styles from './IncidentCard.module.css'

/**
 * IncidentCard
 * Shows one community-reported incident with type, location, time, upvote.
 *
 * Props:
 *   incident {object} — incident from Firestore
 *   onSelect {function} — optional, called when user clicks to see on map
 */
export default function IncidentCard({ incident, onSelect }) {
  const config = getIncidentTypeConfig(incident.type)
  const [upvoted, setUpvoted] = useState(false)
  const [localUpvotes, setLocalUpvotes] = useState(incident.upvotes || 0)

  async function handleUpvote(e) {
    e.stopPropagation()
    if (upvoted) return
    setUpvoted(true)
    setLocalUpvotes((n) => n + 1)
    await upvoteIncident(incident.id)
  }

  return (
    <div
      className={`card ${styles.card} ${styles[config.severity]}`}
      onClick={() => onSelect?.(incident)}
      role={onSelect ? 'button' : undefined}
      tabIndex={onSelect ? 0 : undefined}
    >
      {/* Header row */}
      <div className={styles.header}>
        <span className={styles.emoji}>{config.emoji}</span>
        <div className={styles.headerText}>
          <span className={`badge badge-${config.severity}`}>{config.label}</span>
          <span className={styles.location}>📍 {incident.locationName}</span>
        </div>
        <span className={styles.time}>{timeAgo(incident.createdAt)}</span>
      </div>

      {/* Description */}
      {incident.description && (
        <p className={styles.description}>{incident.description}</p>
      )}

      {/* Footer row */}
      <div className={styles.footer}>
        <span className={styles.reporter}>Reported by {incident.reporterName}</span>
        <button
          className={`${styles.upvoteBtn} ${upvoted ? styles.upvoted : ''}`}
          onClick={handleUpvote}
          aria-label="Confirm this incident"
          title="Confirm — I see this too"
        >
          👍 {localUpvotes} confirmed
        </button>
      </div>
    </div>
  )
}

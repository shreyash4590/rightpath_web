import { useEffect, useState } from 'react'
import { subscribeToActiveIncidents } from '../services/incidentService'
import { getCurrentWeather } from '../services/weatherService'
import { generateAlertMessage } from '../services/aiService'
import { requestNotificationPermission } from '../services/firebase'
import styles from './AlertsPage.module.css'

export default function AlertsPage() {
  const [incidents, setIncidents]   = useState([])
  const [weather, setWeather]       = useState(null)
  const [alerts, setAlerts]         = useState([])    // AI-generated strings
  const [notifStatus, setNotifStatus] = useState('idle') // idle | granted | denied | loading
  const [generatingAlerts, setGeneratingAlerts] = useState(false)

  // Load incidents and weather
  useEffect(() => {
    const unsubscribe = subscribeToActiveIncidents(setIncidents)
    getCurrentWeather('Pune').then(setWeather).catch(() => {})
    return unsubscribe
  }, [])

  // Generate AI alerts when we have both incidents and weather
  useEffect(() => {
    if (incidents.length === 0 || generatingAlerts) return
    setGeneratingAlerts(true)

    const highPriority = incidents
      .filter(i => ['accident', 'road_blocked', 'landslide', 'waterlogging'].includes(i.type))
      .slice(0, 5) // cap at 5 to stay within free-tier limits

    Promise.all(highPriority.map(i => generateAlertMessage(i, weather)))
      .then(messages => setAlerts(messages.filter(Boolean)))
      .finally(() => setGeneratingAlerts(false))
  }, [incidents.length, weather])

  async function handleEnableNotifications() {
    setNotifStatus('loading')
    const token = await requestNotificationPermission()
    if (token) {
      setNotifStatus('granted')
      // In a full build: save token to Firestore against this user's device
      console.info('[FCM token]', token)
    } else {
      setNotifStatus('denied')
    }
  }

  const highSeverityCount = incidents.filter(i =>
    ['accident', 'road_blocked', 'landslide'].includes(i.type)
  ).length

  return (
    <div className="container">
      <div className={styles.page}>

        <div className={styles.header}>
          <h1 className={styles.title}>Active Alerts</h1>
          <p className={styles.subtitle}>
            AI-generated advisories based on community reports and live weather.
          </p>
        </div>

        {/* Notification opt-in card */}
        <div className={`card ${styles.notifCard}`}>
          <div className={styles.notifLeft}>
            <span className={styles.notifIcon}>🔔</span>
            <div>
              <h3>Get notified early</h3>
              <p>Receive push notifications before you leave home — before you're stuck in traffic.</p>
            </div>
          </div>
          {notifStatus === 'idle' && (
            <button className="btn btn-primary" onClick={handleEnableNotifications}>
              Enable Notifications
            </button>
          )}
          {notifStatus === 'loading' && <span className={styles.notifMuted}>Requesting…</span>}
          {notifStatus === 'granted' && <span className={styles.notifSuccess}>✅ Enabled!</span>}
          {notifStatus === 'denied' && <span className={styles.notifError}>Permission denied. Enable in browser settings.</span>}
        </div>

        {/* Summary stats */}
        <div className={styles.statsRow}>
          <div className={`card ${styles.statCard}`}>
            <span className={styles.statNum}>{incidents.length}</span>
            <span className={styles.statLbl}>Total active</span>
          </div>
          <div className={`card ${styles.statCard} ${highSeverityCount > 0 ? styles.statCardDanger : ''}`}>
            <span className={styles.statNum}>{highSeverityCount}</span>
            <span className={styles.statLbl}>High severity</span>
          </div>
          <div className={`card ${styles.statCard}`}>
            <span className={styles.statNum}>{alerts.length}</span>
            <span className={styles.statLbl}>AI advisories</span>
          </div>
        </div>

        {/* AI-generated alerts */}
        <section>
          <h2 className={styles.sectionTitle}>AI Road Advisories</h2>
          {generatingAlerts && (
            <div className={styles.generating}>
              <div className="spinner" />
              <p>Generating smart alerts…</p>
            </div>
          )}
          {!generatingAlerts && alerts.length === 0 && (
            <div className={`card ${styles.empty}`}>
              ✅ No high-severity incidents right now. Roads appear safe.
            </div>
          )}
          <div className={styles.alertList}>
            {alerts.map((msg, idx) => (
              <div key={idx} className={`card ${styles.alertCard}`}>
                <span className={styles.alertDot} />
                <p>{msg}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Weather note */}
        {weather?.isRaining && (
          <div className={`card ${styles.weatherNote}`}>
            🌧️ <strong>Rain is active in {weather.city}</strong> — road conditions may worsen.
            Allow extra time and prefer main roads over shortcuts.
          </div>
        )}

      </div>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { subscribeToActiveIncidents } from '../services/incidentService'
import { getCurrentWeather, getWeatherAdvisory, isBadWeatherForTraffic } from '../services/weatherService'
import AlertBanner from '../components/AlertBanner'
import WeatherWidget from '../components/WeatherWidget'
import IncidentCard from '../components/IncidentCard'
import styles from './HomePage.module.css'

export default function HomePage() {
  const [incidents, setIncidents] = useState([])
  const [weather, setWeather]     = useState(null)
  const [weatherLoading, setWeatherLoading] = useState(true)
  const [bannerDismissed, setBannerDismissed] = useState(false)

  // Real-time incidents from Firestore
  useEffect(() => {
    const unsubscribe = subscribeToActiveIncidents(setIncidents)
    return unsubscribe
  }, [])

  // Weather on mount
  useEffect(() => {
    getCurrentWeather('Pune')
      .then(setWeather)
      .catch(() => {}) // silently ignore — widget handles null
      .finally(() => setWeatherLoading(false))
  }, [])

  const advisory       = weather ? getWeatherAdvisory(weather) : null
  const showBanner     = !bannerDismissed && (advisory || incidents.some(i => i.type === 'accident' || i.type === 'road_blocked'))
  const bannerMessage  = advisory ?? (incidents.length > 0 ? `🚨 ${incidents.length} active incident(s) on roads near you` : null)
  const bannerSeverity = weather?.isStormy ? 'danger' : 'warning'

  // Stats for hero section
  const dangerCount = incidents.filter(i => ['accident','road_blocked','landslide'].includes(i.type)).length

  return (
    <div className={styles.page}>
      {/* Early warning banner */}
      {showBanner && bannerMessage && (
        <AlertBanner
          message={bannerMessage}
          severity={bannerSeverity}
          onDismiss={() => setBannerDismissed(true)}
        />
      )}

      {/* Hero */}
      <section className={styles.hero}>
        <div className="container">
          <h1 className={styles.heroTitle}>
            Know before <span className={styles.accent}>you go.</span>
          </h1>
          <p className={styles.heroSubtitle}>
            Real-time community alerts for traffic, accidents, waterlogging,
            and road blocks — especially during monsoon season.
          </p>
          <div className={styles.heroCtas}>
            <Link to="/map" className="btn btn-primary">View Live Map</Link>
            <Link to="/report" className="btn btn-outline">Report an Incident</Link>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <div className="container">
        <div className={styles.statsBar}>
          <div className={styles.stat}>
            <span className={styles.statNumber}>{incidents.length}</span>
            <span className={styles.statLabel}>Active alerts</span>
          </div>
          <div className={styles.stat}>
            <span className={`${styles.statNumber} ${dangerCount > 0 ? styles.statDanger : ''}`}>
              {dangerCount}
            </span>
            <span className={styles.statLabel}>High severity</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statNumber}>
              {incidents.reduce((sum, i) => sum + (i.upvotes || 0), 0)}
            </span>
            <span className={styles.statLabel}>Total confirmations</span>
          </div>
        </div>
      </div>

      {/* Main content grid */}
      <div className="container">
        <div className={styles.grid}>

          {/* Left — recent incidents feed */}
          <section className={styles.feedSection}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Recent Incidents</h2>
              <Link to="/map" className={styles.seeAll}>See on map →</Link>
            </div>
            {incidents.length === 0 ? (
              <div className={`card ${styles.emptyState}`}>
                <span>✅</span>
                <p>No active incidents reported. Roads look clear!</p>
              </div>
            ) : (
              <div className={styles.feed}>
                {incidents.slice(0, 5).map(incident => (
                  <IncidentCard key={incident.id} incident={incident} />
                ))}
              </div>
            )}
          </section>

          {/* Right — weather + quick report */}
          <aside className={styles.sidebar}>
            <h2 className={styles.sectionTitle}>Current Weather</h2>
            <WeatherWidget weather={weather} loading={weatherLoading} />

            <div className={`card ${styles.reportCta}`}>
              <span className={styles.reportIcon}>📢</span>
              <h3>See something on the road?</h3>
              <p>Report accidents, waterlogging, blockages — help others plan safer routes.</p>
              <Link to="/report" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                Report Now
              </Link>
            </div>
          </aside>

        </div>
      </div>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { subscribeToActiveIncidents } from '../services/incidentService'
import IncidentMap from '../components/IncidentMap'
import IncidentCard from '../components/IncidentCard'
import styles from './MapPage.module.css'

const FILTER_OPTIONS = [
  { value: 'all',          label: 'All' },
  { value: 'accident',     label: '🚨 Accidents' },
  { value: 'heavy_traffic',label: '🚦 Traffic' },
  { value: 'road_blocked', label: '🚧 Blocked' },
  { value: 'waterlogging', label: '🌊 Waterlogging' },
]

export default function MapPage() {
  const [incidents, setIncidents]   = useState([])
  const [filter, setFilter]         = useState('all')
  const [selectedIncident, setSelectedIncident] = useState(null)

  useEffect(() => {
    const unsubscribe = subscribeToActiveIncidents(setIncidents)
    return unsubscribe
  }, [])

  const filtered = filter === 'all'
    ? incidents
    : incidents.filter(i => i.type === filter)

  return (
    <div className={styles.page}>
      {/* Filter bar */}
      <div className={styles.filterBar}>
        <div className="container">
          <div className={styles.filters}>
            {FILTER_OPTIONS.map(opt => (
              <button
                key={opt.value}
                className={`${styles.filterBtn} ${filter === opt.value ? styles.filterActive : ''}`}
                onClick={() => setFilter(opt.value)}
              >
                {opt.label}
              </button>
            ))}
            <span className={styles.count}>{filtered.length} incidents</span>
          </div>
        </div>
      </div>

      {/* Map + sidebar */}
      <div className={styles.layout}>
        {/* Sidebar */}
        <aside className={styles.sidebar}>
          {filtered.length === 0 ? (
            <div className={styles.empty}>
              <p>✅ No active incidents for this filter.</p>
            </div>
          ) : (
            filtered.map(incident => (
              <IncidentCard
                key={incident.id}
                incident={incident}
                onSelect={setSelectedIncident}
              />
            ))
          )}
        </aside>

        {/* Map */}
        <div className={styles.mapArea}>
          <IncidentMap incidents={filtered} height="100%" />
        </div>
      </div>
    </div>
  )
}

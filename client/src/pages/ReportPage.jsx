import { useState } from 'react'
import { reportIncident, INCIDENT_TYPES } from '../services/incidentService'
import IncidentMap from '../components/IncidentMap'
import styles from './ReportPage.module.css'

const INITIAL_FORM = {
  type:         'heavy_traffic',
  locationName: '',
  description:  '',
  reporterName: '',
}

export default function ReportPage() {
  const [form, setForm]         = useState(INITIAL_FORM)
  const [pin, setPin]           = useState(null)   // { lat, lng }
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess]   = useState(false)
  const [error, setError]       = useState('')

  function handleChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  function handleMapClick({ lat, lng }) {
    setPin({ lat, lng })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!pin) {
      setError('Please click on the map to pick the incident location.')
      return
    }
    if (!form.locationName.trim()) {
      setError('Please enter a location name (e.g. Sinhagad Road, Near FC Road).')
      return
    }

    setSubmitting(true)
    try {
      await reportIncident({
        type:         form.type,
        description:  form.description,
        locationName: form.locationName,
        reporterName: form.reporterName || 'Anonymous',
        lat:          pin.lat,
        lng:          pin.lng,
      })
      setSuccess(true)
      setForm(INITIAL_FORM)
      setPin(null)
    } catch (err) {
      setError('Could not submit the report. Please try again.')
      console.error('[ReportPage]', err)
    } finally {
      setSubmitting(false)
    }
  }

  if (success) {
    return (
      <div className="container">
        <div className={styles.successCard}>
          <span className={styles.successIcon}>✅</span>
          <h2>Report submitted!</h2>
          <p>Your incident report is now live on the map. Other commuters will be alerted. Thank you!</p>
          <button className="btn btn-primary" onClick={() => setSuccess(false)}>
            Report Another
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="container">
      <div className={styles.page}>
        <div className={styles.intro}>
          <h1 className={styles.title}>Report a Road Incident</h1>
          <p className={styles.subtitle}>
            Your report helps thousands of commuters take safer routes.
            Pick the location on the map, then fill the details below.
          </p>
        </div>

        <div className={styles.layout}>
          {/* Map — click to drop a pin */}
          <div className={styles.mapSection}>
            <p className={styles.mapHint}>
              📍 Click anywhere on the map to mark the incident location
            </p>
            <IncidentMap
              incidents={[]}
              onMapClick={handleMapClick}
              selectedPin={pin}
              height="420px"
            />
            {pin && (
              <p className={styles.pinInfo}>
                ✅ Location selected — lat {pin.lat.toFixed(4)}, lng {pin.lng.toFixed(4)}
              </p>
            )}
          </div>

          {/* Form */}
          <form className={styles.form} onSubmit={handleSubmit} noValidate>

            <div className="form-group">
              <label className="form-label">Incident Type *</label>
              <select
                name="type"
                value={form.type}
                onChange={handleChange}
                className="form-select"
                required
              >
                {INCIDENT_TYPES.map(t => (
                  <option key={t.value} value={t.value}>
                    {t.emoji} {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Location Name *</label>
              <input
                type="text"
                name="locationName"
                value={form.locationName}
                onChange={handleChange}
                placeholder="e.g. Sinhagad Road near Dandekar Bridge"
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Description (optional)</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Any extra details? Water level, number of vehicles, road condition..."
                className="form-textarea"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Your Name (optional)</label>
              <input
                type="text"
                name="reporterName"
                value={form.reporterName}
                onChange={handleChange}
                placeholder="Anonymous"
                className="form-input"
              />
            </div>

            {error && <p className={styles.error}>{error}</p>}

            <button
              type="submit"
              className={`btn btn-primary ${styles.submitBtn}`}
              disabled={submitting}
            >
              {submitting ? 'Submitting…' : '📢 Submit Report'}
            </button>

          </form>
        </div>
      </div>
    </div>
  )
}

import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import { getIncidentTypeConfig } from '../services/incidentService'
import styles from './IncidentMap.module.css'

// Default center: Pune, Maharashtra
const DEFAULT_CENTER = [18.5204, 73.8567]
const DEFAULT_ZOOM   = 13

/**
 * Build a coloured emoji marker for each incident type.
 * Leaflet default markers need an icon — this creates one from a div so we
 * don't need any image assets.
 */
function makeIcon(emoji) {
  return L.divIcon({
    className: '',
    html: `<div class="${styles.markerBubble}">${emoji}</div>`,
    iconSize:   [36, 36],
    iconAnchor: [18, 36],
    popupAnchor:[0, -38],
  })
}

/**
 * Inner component to handle map click for location picking (used in ReportPage).
 */
function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click(e) {
      onMapClick?.({ lat: e.latlng.lat, lng: e.latlng.lng })
    },
  })
  return null
}

/**
 * IncidentMap
 *
 * Props:
 *   incidents    {array}    — list of active incident objects
 *   onMapClick   {function} — optional, called with { lat, lng } on click (for report form)
 *   selectedPin  {object}   — optional { lat, lng } to show a preview marker
 *   height       {string}   — CSS height string, default '500px'
 */
export default function IncidentMap({
  incidents = [],
  onMapClick,
  selectedPin,
  height = '500px',
}) {
  return (
    <div style={{ height }} className={styles.mapWrapper}>
      <MapContainer
        center={DEFAULT_CENTER}
        zoom={DEFAULT_ZOOM}
        style={{ height: '100%', width: '100%' }}
        className={styles.map}
      >
        {/* Free OpenStreetMap tiles — no API key needed */}
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          maxZoom={19}
        />

        <MapClickHandler onMapClick={onMapClick} />

        {/* Active incident markers */}
        {incidents.map((incident) => {
          const config = getIncidentTypeConfig(incident.type)
          const pos = [incident.coordinates.lat, incident.coordinates.lng]
          return (
            <Marker key={incident.id} position={pos} icon={makeIcon(config.emoji)}>
              <Popup className={styles.popup}>
                <div className={styles.popupContent}>
                  <strong>{config.emoji} {config.label}</strong>
                  <span>📍 {incident.locationName}</span>
                  {incident.description && <p>{incident.description}</p>}
                  <span className={styles.popupMeta}>
                    👍 {incident.upvotes} confirmed
                  </span>
                </div>
              </Popup>
            </Marker>
          )
        })}

        {/* Preview pin when user is picking a location */}
        {selectedPin && (
          <Marker
            position={[selectedPin.lat, selectedPin.lng]}
            icon={makeIcon('📌')}
          >
            <Popup>Your selected location</Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  )
}

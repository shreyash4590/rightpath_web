import styles from './WeatherWidget.module.css'

/**
 * WeatherWidget
 * Compact card showing current weather conditions.
 *
 * Props:
 *   weather  {object|null} — from weatherService.getCurrentWeather()
 *   loading  {boolean}
 */
export default function WeatherWidget({ weather, loading }) {
  if (loading) return <div className={`card ${styles.widget}`}><div className="spinner" /></div>
  if (!weather) return null

  return (
    <div className={`card ${styles.widget} ${weather.isRaining ? styles.rainy : ''}`}>
      <div className={styles.top}>
        <img src={weather.iconUrl} alt={weather.description} className={styles.icon} />
        <div>
          <div className={styles.temp}>{weather.temperature}°C</div>
          <div className={styles.city}>{weather.city}</div>
        </div>
      </div>
      <div className={styles.details}>
        <span>💧 {weather.humidity}%</span>
        <span>🌬️ {weather.windSpeed} km/h</span>
        <span className={styles.desc}>{weather.description}</span>
      </div>
      {weather.isRaining && (
        <div className={styles.rainWarning}>
          🌧️ Rain active — traffic likely on main roads
        </div>
      )}
    </div>
  )
}

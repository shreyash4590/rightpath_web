const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY
const BASE_URL = 'https://api.openweathermap.org/data/2.5'

/**
 * Fetch current weather for a city.
 * Returns a normalised object so the rest of the app never touches raw API shape.
 * @param {string} city
 */
export async function getCurrentWeather(city = 'Pune') {
  const res = await fetch(
    `${BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`
  )
  if (!res.ok) throw new Error(`Weather API error: ${res.status}`)
  const data = await res.json()

  return {
    city:        data.name,
    temperature: Math.round(data.main.temp),
    feelsLike:   Math.round(data.main.feels_like),
    humidity:    data.main.humidity,
    description: data.weather[0].description,
    iconCode:    data.weather[0].icon,
    iconUrl:     `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`,
    windSpeed:   Math.round(data.wind.speed * 3.6), // convert m/s → km/h
    isRaining:   data.weather[0].main === 'Rain' || data.weather[0].main === 'Drizzle',
    isStormy:    data.weather[0].main === 'Thunderstorm',
  }
}

/**
 * Returns true if current weather conditions are likely to cause traffic spikes.
 * Used to auto-trigger the early warning banner.
 */
export function isBadWeatherForTraffic(weather) {
  return weather.isRaining || weather.isStormy || weather.humidity > 85
}

/**
 * Short advisory message based on weather conditions.
 */
export function getWeatherAdvisory(weather) {
  if (weather.isStormy) return '⛈️ Thunderstorm alert — avoid travel if possible'
  if (weather.isRaining) return '🌧️ Rain detected — expect traffic delays on main roads'
  if (weather.humidity > 85) return '💧 High humidity — watch for waterlogging on low roads'
  return null
}

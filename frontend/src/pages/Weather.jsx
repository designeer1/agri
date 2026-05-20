import { useState } from 'react';
import api from '../api/client';

export default function Weather() {
  const [location, setLocation] = useState('');
  const [country, setCountry] = useState('');
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchWeather = async (e) => {
    e.preventDefault();
    if (!location) return;
    setLoading(true);
    setError('');
    try {
      // Current weather
      const weatherRes = await api.get('/weather', { params: { location, country } });
      setWeather(weatherRes.data);
      // Forecast (3 days)
      const forecastRes = await api.get('/forecast', { params: { location, country, days: 3 } });
      setForecast(forecastRes.data.forecast || []);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Failed to fetch weather data');
      setWeather(null);
      setForecast([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold text-white mb-6">🌤️ Live Weather & Forecast</h1>

      <form onSubmit={fetchWeather} className="flex gap-3 mb-8">
        <input
          type="text"
          placeholder="City / Town"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="flex-1 bg-[#0a1f10] border border-green-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-green-500"
          required
        />
        <input
          type="text"
          placeholder="Country code (e.g., IN, US)"
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          className="w-32 bg-[#0a1f10] border border-green-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-green-500"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-green-600 hover:bg-green-700 px-6 rounded-lg text-white font-medium transition disabled:opacity-50"
        >
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {error && <p className="text-red-400 mb-4">{error}</p>}

      {weather && (
        <div className="bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-800 rounded-2xl p-6 mb-8 shadow-lg">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold text-white">{weather.city}</h2>
              <p className="text-green-300 text-lg mt-1">{weather.condition}</p>
            </div>
            <div className="text-right">
              <p className="text-5xl font-bold text-white">{Math.round(weather.temperature_c)}°C</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 mt-6 text-center">
            <div className="bg-green-900/30 p-3 rounded-lg">
              <p className="text-gray-400 text-sm">Humidity</p>
              <p className="text-white text-xl font-semibold">{weather.humidity_pct}%</p>
            </div>
            <div className="bg-green-900/30 p-3 rounded-lg">
              <p className="text-gray-400 text-sm">Wind Speed</p>
              <p className="text-white text-xl font-semibold">{weather.wind_speed_ms} m/s</p>
            </div>
            <div className="bg-green-900/30 p-3 rounded-lg">
              <p className="text-gray-400 text-sm">Feels like</p>
              <p className="text-white text-xl font-semibold">—</p>
            </div>
          </div>
        </div>
      )}

      {forecast.length > 0 && (
        <div className="bg-[#06170a] border border-green-800 rounded-2xl p-6">
          <h3 className="text-xl font-semibold text-white mb-4">📅 3‑Day Forecast</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {forecast.map((day, idx) => (
              <div key={idx} className="bg-green-900/20 p-4 rounded-xl border border-green-800">
                <p className="text-green-300 font-medium">{day.date}</p>
                <p className="text-2xl font-bold text-white mt-1">
                  {Math.round((day.max_temp + day.min_temp) / 2)}°C
                </p>
                <p className="text-sm text-gray-400">{day.condition}</p>
                <div className="mt-2 text-sm">
                  <span className="text-blue-400">💧 {day.humidity}%</span>
                  <span className="ml-3 text-cyan-400">🌧️ {day.rain_mm.toFixed(1)} mm</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
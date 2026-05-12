import { useEffect, useState } from 'react';
import api from '../../api/client';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function AdminWeather() {
  const [current, setCurrent] = useState({});
  const [forecast, setForecast] = useState({});
  const [alerts, setAlerts] = useState({});
  const [advisory, setAdvisory] = useState({});

  useEffect(() => {
    const fetch = async () => {
      const [c, f, a, ad] = await Promise.all([
        api.get('/admin/weather/current'),
        api.get('/admin/weather/forecast'),
        api.get('/admin/weather/alerts'),
        api.get('/admin/weather/farming-advisory'),
      ]);
      setCurrent(c.data);
      setForecast(f.data);
      setAlerts(a.data);
      setAdvisory(ad.data);
    };
    fetch();
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Weather Intelligence</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-[#06170a] border border-green-950 p-4">
          <h2 className="text-xl font-semibold text-white mb-2">Current Weather</h2>
          <p className="text-green-100"><span className="text-green-300">Temperature:</span> {current.temperature}°C</p>
          <p className="text-green-100"><span className="text-green-300">Humidity:</span> {current.humidity}%</p>
          <p className="text-green-100"><span className="text-green-300">Wind Speed:</span> {current.wind_speed} m/s</p>
          <p className="text-green-100"><span className="text-green-300">Rainfall:</span> {current.rainfall} mm</p>
        </div>
        <div className="rounded-2xl bg-[#06170a] border border-green-950 p-4">
          <h2 className="text-xl font-semibold text-white mb-2">Alerts</h2>
          <p className="text-green-100"><span className="text-green-300">Storm:</span> {alerts.storm_warning ? '⚠️ Warning' : 'Clear'}</p>
          <p className="text-green-100"><span className="text-green-300">Heatwave:</span> {alerts.heatwave_warning ? '⚠️ Warning' : 'Clear'}</p>
          <p className="text-green-100"><span className="text-green-300">Flood:</span> {alerts.flood_warning ? '⚠️ Warning' : 'Clear'}</p>
        </div>
        <div className="rounded-2xl bg-[#06170a] border border-green-950 p-4">
          <h2 className="text-xl font-semibold text-white mb-2">Farming Advisory</h2>
          <p className="text-green-100"><span className="text-green-300">Spray Timing:</span> {advisory.spray_timing}</p>
          <p className="text-green-100"><span className="text-green-300">Harvest Warning:</span> {advisory.harvest_warning}</p>
          <p className="text-green-100"><span className="text-green-300">Irrigation Advice:</span> {advisory.irrigation_advice}</p>
        </div>
        <div className="col-span-1 md:col-span-2 rounded-2xl bg-[#06170a] border border-green-950 p-4">
          <h2 className="text-xl font-semibold text-white mb-4">7-Day Forecast</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={forecast.seven_day_forecast}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a3a1a" />
              <XAxis dataKey="day" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip contentStyle={{ backgroundColor: '#0b1f10', border: '1px solid #2e7d32', color: '#fff' }} />
              <Line type="monotone" dataKey="temp" stroke="#4CAF50" name="Temp °C" />
              <Line type="monotone" dataKey="rain" stroke="#2196F3" name="Rain (mm)" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
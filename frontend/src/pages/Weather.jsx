import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../api/client';

export default function Weather() {
  const [location, setLocation] = useState('');
  const [country, setCountry] = useState('');
  const { data, refetch, isLoading } = useQuery({
    queryKey: ['weather', location, country],
    queryFn: () => api.get('/weather', { params: { location, country } }).then(res => res.data),
    enabled: false,
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">🌤️ Live Weather</h1>
      <form onSubmit={(e) => { e.preventDefault(); if (location) refetch(); }} className="flex gap-2 mb-6">
        <input type="text" placeholder="Location" value={location} onChange={e => setLocation(e.target.value)} className="border p-2 rounded flex-1" required />
        <input type="text" placeholder="Country (optional)" value={country} onChange={e => setCountry(e.target.value)} className="border p-2 rounded" />
        <button type="submit" className="bg-blue-600 text-white px-4 rounded">Search</button>
      </form>
      {isLoading && <p>Loading...</p>}
      {data && (
        <div className="bg-white p-4 rounded shadow">
          <h2 className="text-xl">{data.city}</h2>
          <div className="grid grid-cols-3 gap-4 mt-2">
            <div><span className="font-bold">Temp:</span> {data.temperature_c}°C</div>
            <div><span className="font-bold">Humidity:</span> {data.humidity_pct}%</div>
            <div><span className="font-bold">Wind:</span> {data.wind_speed_ms} m/s</div>
          </div>
          <p className="mt-2">Condition: {data.condition}</p>
        </div>
      )}
    </div>
  );
}
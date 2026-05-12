import { useState } from 'react';
import api from '../api/client';
import toast from 'react-hot-toast';

export default function Irrigation() {
  const [form, setForm] = useState({ crop: 'Rice', stage: 'mid', temp_c: 28, humidity: 65, wind_speed: 2, area_ha: 1, rain_mm_day: 0 });
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/irrigation/calculate', form);
      setResult(res.data);
    } catch {
      toast.error('Calculation failed');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">💧 Irrigation Planner</h1>
      <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow mb-6 grid grid-cols-2 gap-4">
        <input type="text" placeholder="Crop" value={form.crop} onChange={e => setForm({...form, crop: e.target.value})} className="border p-2 rounded" />
        <select value={form.stage} onChange={e => setForm({...form, stage: e.target.value})} className="border p-2 rounded">
          <option value="init">Initial</option><option value="mid">Mid</option><option value="end">Late</option>
        </select>
        <input type="number" step="0.5" placeholder="Temp °C" value={form.temp_c} onChange={e => setForm({...form, temp_c: parseFloat(e.target.value)})} className="border p-2 rounded" />
        <input type="number" step="1" placeholder="Humidity %" value={form.humidity} onChange={e => setForm({...form, humidity: parseFloat(e.target.value)})} className="border p-2 rounded" />
        <input type="number" step="0.5" placeholder="Wind m/s" value={form.wind_speed} onChange={e => setForm({...form, wind_speed: parseFloat(e.target.value)})} className="border p-2 rounded" />
        <input type="number" step="0.1" placeholder="Area (ha)" value={form.area_ha} onChange={e => setForm({...form, area_ha: parseFloat(e.target.value)})} className="border p-2 rounded" />
        <input type="number" step="0.5" placeholder="Rain mm/day" value={form.rain_mm_day} onChange={e => setForm({...form, rain_mm_day: parseFloat(e.target.value)})} className="border p-2 rounded" />
        <button type="submit" className="bg-green-600 text-white py-2 rounded col-span-2">Calculate</button>
      </form>
      {result && (
        <div className="bg-white p-4 rounded shadow">
          <h2 className="text-xl font-semibold">Results</h2>
          <p>ET₀: {result.et0_mm_day} mm/day</p>
          <p>ETc: {result.etc_mm_day} mm/day</p>
          <p>Net irrigation: {result.net_irrigation_mm_day} mm/day</p>
          <p>Volume needed: {result.volume_m3_day} m³/day</p>
        </div>
      )}
    </div>
  );
}
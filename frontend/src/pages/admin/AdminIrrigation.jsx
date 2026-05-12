import { useEffect, useState } from 'react';
import api from '../../api/client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function AdminIrrigation() {
  const [inputs, setInputs] = useState({});
  const [water, setWater] = useState({});
  const [analytics, setAnalytics] = useState({});
  const [recs, setRecs] = useState({});

  useEffect(() => {
    const fetch = async () => {
      const [i, w, a, r] = await Promise.all([
        api.get('/admin/irrigation/inputs'),
        api.get('/admin/irrigation/water-metrics'),
        api.get('/admin/irrigation/analytics'),
        api.get('/admin/irrigation/ai-recommendations'),
      ]);
      setInputs(i.data); setWater(w.data); setAnalytics(a.data); setRecs(r.data);
    };
    fetch();
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Irrigation Analytics</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-[#06170a] border border-green-950 p-4">
          <h2 className="text-xl font-semibold text-white mb-2">Inputs</h2>
          <p className="text-green-100"><span className="text-green-300">Crop:</span> {inputs.crop}</p>
          <p className="text-green-100"><span className="text-green-300">Area:</span> {inputs.area} ha</p>
          <p className="text-green-100"><span className="text-green-300">Soil:</span> {inputs.soil_type}</p>
          <p className="text-green-100"><span className="text-green-300">Growth Stage:</span> {inputs.growth_stage}</p>
        </div>
        <div className="rounded-2xl bg-[#06170a] border border-green-950 p-4">
          <h2 className="text-xl font-semibold text-white mb-2">Water Metrics</h2>
          <p className="text-green-100"><span className="text-green-300">ET₀:</span> {water.et0} mm/day</p>
          <p className="text-green-100"><span className="text-green-300">Soil Moisture:</span> {water.soil_moisture}%</p>
          <p className="text-green-100"><span className="text-green-300">Water Requirement:</span> {water.water_requirement} m³</p>
        </div>
        <div className="rounded-2xl bg-[#06170a] border border-green-950 p-4">
          <h2 className="text-xl font-semibold text-white mb-2">Analytics</h2>
          <p className="text-green-100"><span className="text-green-300">Schedule:</span> {analytics.irrigation_schedule}</p>
          <p className="text-green-100"><span className="text-green-300">Daily Water Usage:</span> {analytics.daily_water_usage} m³</p>
          <p className="text-green-100"><span className="text-green-300">Water Saving:</span> {analytics.water_saving_percent}%</p>
        </div>
        <div className="rounded-2xl bg-[#06170a] border border-green-950 p-4">
          <h2 className="text-xl font-semibold text-white mb-2">AI Recommendations</h2>
          <p className="text-green-100"><span className="text-green-300">Best Time:</span> {recs.best_irrigation_time}</p>
          <p className="text-green-100"><span className="text-green-300">Method Advice:</span> {recs.drip_sprinkler_advice}</p>
        </div>
      </div>
    </div>
  );
}
import { useEffect, useState } from 'react';
import api from '../../api/client';

export default function AdminMLCropAdvisor() {
  const [inputs, setInputs] = useState({});
  const [recs, setRecs] = useState({});

  useEffect(() => {
    const fetch = async () => {
      const [i, r] = await Promise.all([
        api.get('/admin/ml-crop-advisor/inputs'),
        api.get('/admin/ml-crop-advisor/recommendations'),
      ]);
      setInputs(i.data);
      setRecs(r.data);
    };
    fetch();
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">ML Crop Advisor</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-[#06170a] border border-green-950 p-4">
          <h2 className="text-xl font-semibold text-white mb-2">Inputs</h2>
          <p className="text-green-100"><span className="text-green-300">Soil:</span> {inputs.soil_type}</p>
          <p className="text-green-100"><span className="text-green-300">pH:</span> {inputs.ph}</p>
          <p className="text-green-100"><span className="text-green-300">Rainfall:</span> {inputs.rainfall} mm</p>
          <p className="text-green-100"><span className="text-green-300">Temperature:</span> {inputs.temperature}°C</p>
          <p className="text-green-100"><span className="text-green-300">Season:</span> {inputs.season}</p>
          <p className="text-green-100"><span className="text-green-300">Water Availability:</span> {inputs.water_availability}</p>
        </div>
        <div className="rounded-2xl bg-[#06170a] border border-green-950 p-4">
          <h2 className="text-xl font-semibold text-white mb-2">AI Recommendations</h2>
          <p className="text-green-100"><span className="text-green-300">Recommended Crop:</span> {recs.recommended_crop}</p>
          <p className="text-green-100"><span className="text-green-300">Confidence:</span> {recs.confidence_score}%</p>
          <p className="text-green-100"><span className="text-green-300">Expected Profit:</span> ₹{recs.expected_profit}</p>
          <p className="text-green-100"><span className="text-green-300">Water Need:</span> {recs.water_need}</p>
          <p className="text-green-100"><span className="text-green-300">MSP:</span> ₹{recs.msp}</p>
          <p className="text-green-100"><span className="text-green-300">Demand Trend:</span> {recs.demand_trend}</p>
          <p className="text-green-100"><span className="text-green-300">Export Potential:</span> {recs.export_potential}</p>
        </div>
      </div>
    </div>
  );
}
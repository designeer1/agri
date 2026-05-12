import { useEffect, useState } from 'react';
import api from '../../api/client';

export default function AdminYieldPredictor() {
  const [inputs, setInputs] = useState({});
  const [outputs, setOutputs] = useState({});
  const [forecast, setForecast] = useState({});

  useEffect(() => {
    const fetch = async () => {
      const [i, o, f] = await Promise.all([
        api.get('/admin/yield-predictor/inputs'),
        api.get('/admin/yield-predictor/outputs'),
        api.get('/admin/yield-predictor/forecast'),
      ]);
      setInputs(i.data); setOutputs(o.data); setForecast(f.data);
    };
    fetch();
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Yield Predictor</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-[#06170a] border border-green-950 p-4">
          <h2 className="text-xl font-semibold text-white mb-2">Farm Inputs</h2>
          <p className="text-green-100"><span className="text-green-300">Crop:</span> {inputs.crop_name}</p>
          <p className="text-green-100"><span className="text-green-300">Area:</span> {inputs.area} ha</p>
          <p className="text-green-100"><span className="text-green-300">Soil:</span> {inputs.soil_type}</p>
          <p className="text-green-100"><span className="text-green-300">Weather:</span> {inputs.weather_conditions}</p>
          <p className="text-green-100"><span className="text-green-300">Irrigation:</span> {inputs.irrigation_method}</p>
        </div>
        <div className="rounded-2xl bg-[#06170a] border border-green-950 p-4">
          <h2 className="text-xl font-semibold text-white mb-2">AI Outputs</h2>
          <p className="text-green-100"><span className="text-green-300">Expected Yield:</span> {outputs.expected_yield} t/ha</p>
          <p className="text-green-100"><span className="text-green-300">Estimated Revenue:</span> ₹{outputs.estimated_revenue}</p>
          <p className="text-green-100"><span className="text-green-300">Profit:</span> ₹{outputs.profit_prediction}</p>
          <p className="text-green-100"><span className="text-green-300">Risk Score:</span> {outputs.risk_score}</p>
        </div>
        <div className="col-span-1 md:col-span-2 rounded-2xl bg-[#06170a] border border-green-950 p-4">
          <h2 className="text-xl font-semibold text-white mb-2">Forecast Analytics</h2>
          <p className="text-green-100"><span className="text-green-300">Historical Comparison:</span> {forecast.historical_comparison}</p>
          <p className="text-green-100"><span className="text-green-300">Confidence Score:</span> {forecast.confidence_score}%</p>
        </div>
      </div>
    </div>
  );
}
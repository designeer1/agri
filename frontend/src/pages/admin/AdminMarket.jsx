import { useEffect, useState } from 'react';
import api from '../../api/client';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function AdminMarket() {
  const [marketData, setMarketData] = useState([]);
  const [priceAnalytics, setPriceAnalytics] = useState({});
  const [insights, setInsights] = useState({});

  useEffect(() => {
    const fetch = async () => {
      const [md, pa, ai] = await Promise.all([
        api.get('/admin/market/data'),
        api.get('/admin/market/price-analytics'),
        api.get('/admin/market/ai-insights'),
      ]);
      setMarketData(md.data);
      setPriceAnalytics(pa.data);
      setInsights(ai.data);
    };
    fetch();
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Market Intelligence</h1>
      <div className="rounded-2xl bg-[#06170a] border border-green-950 p-4">
        <h2 className="text-xl font-semibold text-white mb-4">Market Data</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-[#0b1f10] border-b border-green-900">
              <tr><th className="px-4 py-3 text-left text-green-300">Crop</th><th className="px-4 py-3 text-left text-green-300">MSP (₹/qtl)</th><th className="px-4 py-3 text-left text-green-300">Current Mandi Price</th><th className="px-4 py-3 text-left text-green-300">International Price</th></tr></thead>
            <tbody>{marketData.map(m => <tr key={m.crop_name} className="border-t border-green-900"><td className="px-4 py-2 text-white">{m.crop_name}</td><td className="px-4 py-2 text-green-300">{m.msp}</td><td className="px-4 py-2 text-green-300">{m.current_mandi_price}</td><td className="px-4 py-2 text-green-300">${m.international_price}</td></tr>)}</tbody>
          </table>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-[#06170a] border border-green-950 p-4">
          <h2 className="text-xl font-semibold text-white mb-4">Price Analytics (Daily Trend)</h2>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={priceAnalytics.daily_trend?.map((v,i)=>({day:i+1,price:v}))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a3a1a" />
              <XAxis dataKey="day" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip contentStyle={{ backgroundColor: '#0b1f10', border: '1px solid #2e7d32', color: '#fff' }} />
              <Line type="monotone" dataKey="price" stroke="#4CAF50" />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="rounded-2xl bg-[#06170a] border border-green-950 p-4">
          <h2 className="text-xl font-semibold text-white mb-4">AI Insights</h2>
          <p className="text-green-100"><span className="text-green-300">Sell/Hold:</span> {insights.sell_hold_recommendation}</p>
          <p className="text-green-100"><span className="text-green-300">Demand Forecast:</span> {insights.demand_forecast}</p>
          <p className="text-green-100"><span className="text-green-300">Price Prediction:</span> ₹{insights.price_prediction}</p>
          <p className="text-green-100"><span className="text-green-300">Nearby Markets:</span> {insights.nearby_markets?.join(', ')}</p>
          <p className="text-green-100"><span className="text-green-300">Export Demand:</span> {insights.export_demand}</p>
        </div>
      </div>
    </div>
  );
}
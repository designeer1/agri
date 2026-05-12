import { useEffect, useState } from 'react';
import api from '../api/client';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';

const COLORS = ['#2E7D32', '#4CAF50', '#81C784', '#A5D6A7', '#C8E6C9'];

export default function Analytics() {
  const [mlPredictions, setMlPredictions] = useState([]);
  const [featureImportance, setFeatureImportance] = useState([]);
  const [cropStats, setCropStats] = useState([]);
  const [soilDistribution, setSoilDistribution] = useState([]);
  const [seasonSplit, setSeasonSplit] = useState([]);
  const [stateCoverage, setStateCoverage] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30');

  const mlInputs = {
    N: 80, P: 40, K: 40, temperature: 23, humidity: 82, ph: 6.5, rainfall: 200, top_n: 8
  };

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const mlRes = await api.post('/ml/recommend', mlInputs);
        setMlPredictions(mlRes.data.predictions.map(p => ({ name: p.crop, confidence: p.confidence })));

        const impRes = await api.get('/ml/feature-importance');
        setFeatureImportance(impRes.data);

        const cropRes = await api.get('/analytics/crop-stats', { params: { days: timeRange } });
        setCropStats(cropRes.data);

        const soilRes = await api.get('/analytics/soil-stats', { params: { days: timeRange } });
        setSoilDistribution(soilRes.data);

        const seasonRes = await api.get('/analytics/season-stats', { params: { days: timeRange } });
        setSeasonSplit(seasonRes.data);

        const stateRes = await api.get('/analytics/state-stats', { params: { days: timeRange } });
        setStateCoverage(stateRes.data);
      } catch (error) {
        console.error('Analytics fetch error', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [timeRange]);

  if (loading) return <div className="text-center py-6 text-green-300 text-sm">Loading analytics...</div>;

  return (
    <div className="space-y-4">
      {/* Header – compact */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-white">Analytics Dashboard</h1>
          <p className="text-green-300 text-xs mt-0.5">ML-powered insights & farm statistics</p>
        </div>
        <select
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value)}
          className="px-3 py-1.5 rounded-xl bg-[#0b1f10] border border-green-900 text-green-100 text-xs"
        >
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
          <option value="365">Last year</option>
          <option value="all">All time</option>
        </select>
      </div>

      {/* Cards grid – 2x2, compacted */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* ML Crop Predictions */}
        <CompactCard>
          <CompactHeader icon="🤖" title="ML Crop Recommendations" subtitle="Random Forest • confidence score" />
          <div className="h-56 mt-2">
            {mlPredictions.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={mlPredictions} layout="vertical" margin={{ left: 30, right: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a3a1a" />
                  <XAxis type="number" tick={{ fill: '#9ca3af', fontSize: 10 }} />
                  <YAxis type="category" dataKey="name" width={80} tick={{ fill: '#d1d5db', fontSize: 10 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#0b1f10', border: '1px solid #2e7d32', color: '#fff', fontSize: 11 }} />
                  <Bar dataKey="confidence" fill="#4CAF50" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-green-300 text-sm">No predictions</div>
            )}
          </div>
        </CompactCard>

        {/* Feature Importance */}
        <CompactCard>
          <CompactHeader icon="📊" title="Feature Importance (ML)" subtitle="How factors affect crop prediction" />
          <div className="h-56 mt-2">
            {featureImportance.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={featureImportance} layout="vertical" margin={{ left: 50, right: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a3a1a" />
                  <XAxis type="number" tick={{ fill: '#9ca3af', fontSize: 10 }} />
                  <YAxis type="category" dataKey="name" width={100} tick={{ fill: '#d1d5db', fontSize: 10 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#0b1f10', border: '1px solid #2e7d32', color: '#fff', fontSize: 11 }} />
                  <Bar dataKey="importance" fill="#81C784" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-green-300 text-sm">No data</div>
            )}
          </div>
        </CompactCard>

        {/* Crop Distribution */}
        <CompactCard>
          <CompactHeader icon="🌾" title="Crop Distribution" subtitle="Based on your farm visits" />
          <div className="h-56 mt-2">
            {cropStats.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cropStats} layout="vertical" margin={{ left: 30, right: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a3a1a" />
                  <XAxis type="number" tick={{ fill: '#9ca3af', fontSize: 10 }} />
                  <YAxis type="category" dataKey="name" width={80} tick={{ fill: '#d1d5db', fontSize: 10 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#0b1f10', border: '1px solid #2e7d32', color: '#fff', fontSize: 11 }} />
                  <Bar dataKey="value" fill="#2E7D32" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-green-300 text-sm">No crop data</div>
            )}
          </div>
        </CompactCard>

        {/* Soil Type Distribution – pie chart */}
        <CompactCard>
          <CompactHeader icon="🧪" title="Soil Type Distribution" subtitle="From your recorded soils" />
          {soilDistribution.length > 0 ? (
            <>
              <div className="h-44 mt-1">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={soilDistribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={55}
                      label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                      fontSize={10}
                    >
                      {soilDistribution.map((_, idx) => (
                        <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#0b1f10', border: '1px solid #2e7d32', color: '#fff', fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap justify-center gap-2 mt-2">
                {soilDistribution.map((s, idx) => (
                  <span key={idx} className="inline-flex items-center text-xs text-green-300">
                    <span className="w-2 h-2 rounded-full mr-1" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                    {s.name} ({s.value}%)
                  </span>
                ))}
              </div>
            </>
          ) : (
            <div className="h-44 flex items-center justify-center text-green-300 text-sm">No data</div>
          )}
        </CompactCard>
      </div>

      {/* Second row – Season Split & State Coverage */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <CompactCard>
          <CompactHeader icon="🌾" title="Season Split" />
          <div className="h-52 mt-2">
            {seasonSplit.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={seasonSplit}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a3a1a" />
                  <XAxis dataKey="name" tick={{ fill: '#d1d5db', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#9ca3af', fontSize: 10 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#0b1f10', border: '1px solid #2e7d32', color: '#fff', fontSize: 11 }} />
                  <Bar dataKey="value" fill="#F9A825" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-green-300 text-sm">No data</div>
            )}
          </div>
        </CompactCard>

        <CompactCard>
          <CompactHeader icon="📍" title="State Coverage" />
          <div className="h-52 mt-2">
            {stateCoverage.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stateCoverage} layout="vertical" margin={{ left: 20, right: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a3a1a" />
                  <XAxis type="number" tick={{ fill: '#9ca3af', fontSize: 10 }} />
                  <YAxis type="category" dataKey="name" width={90} tick={{ fill: '#d1d5db', fontSize: 11 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#0b1f10', border: '1px solid #2e7d32', color: '#fff', fontSize: 11 }} />
                  <Bar dataKey="value" fill="#4CAF50" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-green-300 text-sm">No data</div>
            )}
          </div>
        </CompactCard>
      </div>
    </div>
  );
}

// Compact card component
function CompactCard({ children }) {
  return (
    <div className="rounded-2xl p-3 bg-[#06170a] border border-green-950 shadow-md">
      {children}
    </div>
  );
}

// Compact header with icon, title, optional subtitle
function CompactHeader({ icon, title, subtitle }) {
  return (
    <div className="mb-1">
      <h2 className="text-base font-bold text-white flex items-center gap-1">
        <span>{icon}</span> {title}
      </h2>
      {subtitle && <p className="text-green-300 text-xs mt-0.5">{subtitle}</p>}
    </div>
  );
}
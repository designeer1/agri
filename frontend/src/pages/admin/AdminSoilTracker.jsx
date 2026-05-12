import { useEffect, useState } from 'react';
import api from '../../api/client';
import { 
  Droplets, 
  Activity, 
  TrendingUp, 
  AlertTriangle,
  CheckCircle,
  Loader,
  Globe,
  Thermometer,
  Leaf,
  Zap
} from 'lucide-react';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  PieChart,
  Pie
} from 'recharts';

export default function AdminSoilTracker() {
  const [info, setInfo] = useState({});
  const [nutrients, setNutrients] = useState({});
  const [micro, setMicro] = useState({});
  const [health, setHealth] = useState({});
  const [recs, setRecs] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedFarmer, setSelectedFarmer] = useState('all');
  const [farmersList, setFarmersList] = useState([]);

  useEffect(() => {
    fetchSoilData();
  }, [selectedFarmer]);

  const fetchSoilData = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams({ farmerId: selectedFarmer }).toString();
      
      const [i, n, m, h, r, farmers] = await Promise.all([
        api.get(`/admin/soil-tracker/information?${queryParams}`).catch(() => ({ data: {} })),
        api.get(`/admin/soil-tracker/nutrients?${queryParams}`).catch(() => ({ data: {} })),
        api.get(`/admin/soil-tracker/micronutrients?${queryParams}`).catch(() => ({ data: {} })),
        api.get(`/admin/soil-tracker/health?${queryParams}`).catch(() => ({ data: {} })),
        api.get(`/admin/soil-tracker/ai-recommendations?${queryParams}`).catch(() => ({ data: {} })),
        api.get('/admin/farmers-list').catch(() => ({ data: [] }))
      ]);
      
      setInfo(i.data);
      setNutrients(n.data);
      setMicro(m.data);
      setHealth(h.data);
      setRecs(r.data);
      setFarmersList(farmers.data);
    } catch (err) {
      console.error('Error fetching soil data:', err);
    } finally {
      setLoading(false);
    }
  };

  const getNutrientStatus = (value, type) => {
    if (type === 'N') {
      if (value >= 280) return { status: 'Optimal', color: 'text-green-400', bg: 'bg-green-500' };
      if (value >= 140) return { status: 'Moderate', color: 'text-yellow-400', bg: 'bg-yellow-500' };
      return { status: 'Deficient', color: 'text-red-400', bg: 'bg-red-500' };
    }
    if (type === 'P') {
      if (value >= 45) return { status: 'Optimal', color: 'text-green-400', bg: 'bg-green-500' };
      if (value >= 23) return { status: 'Moderate', color: 'text-yellow-400', bg: 'bg-yellow-500' };
      return { status: 'Deficient', color: 'text-red-400', bg: 'bg-red-500' };
    }
    if (type === 'K') {
      if (value >= 240) return { status: 'Optimal', color: 'text-green-400', bg: 'bg-green-500' };
      if (value >= 120) return { status: 'Moderate', color: 'text-yellow-400', bg: 'bg-yellow-500' };
      return { status: 'Deficient', color: 'text-red-400', bg: 'bg-red-500' };
    }
    return { status: 'Unknown', color: 'text-gray-400', bg: 'bg-gray-500' };
  };

  const getMicroStatus = (value, optimal) => {
    if (value >= optimal) return { status: 'Sufficient', color: 'text-green-400' };
    if (value >= optimal * 0.6) return { status: 'Moderate', color: 'text-yellow-400' };
    return { status: 'Deficient', color: 'text-red-400' };
  };

  const radarData = [
    { subject: 'Nitrogen', value: (nutrients.nitrogen || 280) / 5, fullMark: 100 },
    { subject: 'Phosphorus', value: (nutrients.phosphorus || 35) / 1.5, fullMark: 100 },
    { subject: 'Potassium', value: (nutrients.potassium || 210) / 3, fullMark: 100 },
    { subject: 'pH', value: ((info.ph_level || 6.8) / 14) * 100, fullMark: 100 },
    { subject: 'Organic Carbon', value: (info.organic_carbon || 0.65) * 100, fullMark: 100 },
    { subject: 'Moisture', value: health.moisture_percent || 34, fullMark: 100 },
  ];

  const nutrientBarData = [
    { name: 'Nitrogen', value: nutrients.nitrogen || 280, optimal: 280 },
    { name: 'Phosphorus', value: nutrients.phosphorus || 35, optimal: 45 },
    { name: 'Potassium', value: nutrients.potassium || 210, optimal: 240 }
  ];

  const micronutrientData = [
    { name: 'Zinc', value: micro.zinc || 0.8, optimal: 1.5, unit: 'ppm' },
    { name: 'Sulfur', value: micro.sulfur || 12, optimal: 15, unit: 'ppm' },
    { name: 'Iron', value: micro.iron || 4.5, optimal: 6, unit: 'ppm' },
    { name: 'Boron', value: micro.boron || 0.3, optimal: 0.5, unit: 'ppm' }
  ];

  const COLORS = ['#22c55e', '#eab308', '#ef4444'];

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-[#0b1a10]">
      <div className="text-center">
        <Loader className="w-12 h-12 text-green-500 animate-spin mx-auto mb-4" />
        <p className="text-green-300">Loading Soil Data...</p>
      </div>
    </div>
  );

  return (
    <div className="p-6 bg-[#0b1a10] min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Soil Tracker</h1>
          <p className="text-gray-400 mt-1">Comprehensive soil health monitoring and analysis</p>
        </div>
        {farmersList.length > 0 && (
          <select
            value={selectedFarmer}
            onChange={(e) => setSelectedFarmer(e.target.value)}
            className="px-4 py-2 rounded-lg bg-[#0b1f10] border border-green-800 text-white"
          >
            <option value="all">All Farmers</option>
            {farmersList.map(farmer => (
              <option key={farmer.id} value={farmer.id}>{farmer.full_name}</option>
            ))}
          </select>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Soil Information */}
        <div className="rounded-2xl bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 hover:border-green-700 transition">
          <div className="p-5 border-b border-green-900">
            <div className="flex items-center gap-2">
              <Globe className="w-5 h-5 text-green-500" />
              <h2 className="text-xl font-semibold text-white">Soil Information</h2>
            </div>
          </div>
          <div className="p-5">
            <div className="space-y-3">
              <div className="bg-[#0b1f10] p-3 rounded-lg flex justify-between items-center">
                <span className="text-green-300">Soil Type</span>
                <span className="text-white font-semibold">{info.soil_type || 'Alluvial'}</span>
              </div>
              <div className="bg-[#0b1f10] p-3 rounded-lg flex justify-between items-center">
                <span className="text-green-300">pH Level</span>
                <div className="flex items-center gap-2">
                  <span className="text-white font-semibold">{info.ph_level || 6.8}</span>
                  <span className={`text-xs px-2 py-1 rounded-full ${info.ph_level >= 6.5 && info.ph_level <= 7.5 ? 'bg-green-900/50 text-green-300' : 'bg-yellow-900/50 text-yellow-300'}`}>
                    {info.ph_level >= 6.5 && info.ph_level <= 7.5 ? 'Optimal' : info.ph_level < 6.5 ? 'Acidic' : 'Alkaline'}
                  </span>
                </div>
              </div>
              <div className="bg-[#0b1f10] p-3 rounded-lg flex justify-between items-center">
                <span className="text-green-300">Organic Carbon</span>
                <span className="text-white font-semibold">{info.organic_carbon || 0.65}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Soil Health */}
        <div className="rounded-2xl bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 hover:border-green-700 transition">
          <div className="p-5 border-b border-green-900">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-green-500" />
              <h2 className="text-xl font-semibold text-white">Soil Health</h2>
            </div>
          </div>
          <div className="p-5">
            <div className="text-center mb-4">
              <div className="inline-flex items-center justify-center w-32 h-32 rounded-full border-4 border-green-500 mb-2">
                <div className="text-center">
                  <div className="text-3xl font-bold text-white">{health.soil_health || 72}%</div>
                  <div className="text-xs text-green-400">Health Score</div>
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="bg-[#0b1f10] p-3 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-green-300">Moisture</span>
                  <span className="text-white font-semibold">{health.moisture_percent || 34}%</span>
                </div>
                <div className="w-full bg-[#0b1a10] rounded-full h-2">
                  <div className="bg-blue-500 rounded-full h-2" style={{ width: `${health.moisture_percent || 34}%` }}></div>
                </div>
              </div>
              <div className="bg-[#0b1f10] p-3 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-green-300">Water Holding Capacity</span>
                  <span className="text-white font-semibold">{health.water_holding_capacity || 45}%</span>
                </div>
                <div className="w-full bg-[#0b1a10] rounded-full h-2">
                  <div className="bg-cyan-500 rounded-full h-2" style={{ width: `${health.water_holding_capacity || 45}%` }}></div>
                </div>
              </div>
              <div className="bg-[#0b1f10] p-3 rounded-lg flex justify-between items-center">
                <span className="text-green-300">Drainage Quality</span>
                <span className={`font-semibold ${health.drainage_quality === 'Good' ? 'text-green-400' : health.drainage_quality === 'Moderate' ? 'text-yellow-400' : 'text-red-400'}`}>
                  {health.drainage_quality || 'Good'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Nutrients Radar Chart */}
        <div className="rounded-2xl bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-green-500" />
            <h2 className="text-xl font-semibold text-white">Nutrients Analysis</h2>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
              <PolarGrid stroke="#1a3a24" />
              <PolarAngleAxis dataKey="subject" stroke="#9ca3af" />
              <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#9ca3af" />
              <Radar name="Nutrients" dataKey="value" stroke="#22c55e" fill="#22c55e" fillOpacity={0.3} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#06170a', border: '1px solid #1a3a24' }}
                formatter={(value) => [`${value.toFixed(1)}%`, 'Level']}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Nutrient Levels Bar Chart */}
        <div className="rounded-2xl bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Zap className="w-5 h-5 text-green-500" />
            <h2 className="text-xl font-semibold text-white">NPK Levels</h2>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={nutrientBarData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a3a24" />
              <XAxis dataKey="name" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#06170a', border: '1px solid #1a3a24' }}
              />
              <Bar dataKey="value" fill="#22c55e">
                {nutrientBarData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.value >= entry.optimal ? '#22c55e' : entry.value >= entry.optimal * 0.6 ? '#eab308' : '#ef4444'} />
                ))}
              </Bar>
              <Bar dataKey="optimal" fill="#9ca3af" opacity={0.5} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Micronutrients */}
        <div className="rounded-2xl bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 hover:border-green-700 transition lg:col-span-2">
          <div className="p-5 border-b border-green-900">
            <div className="flex items-center gap-2">
              <Droplets className="w-5 h-5 text-green-500" />
              <h2 className="text-xl font-semibold text-white">Micronutrients</h2>
            </div>
          </div>
          <div className="p-5">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {micronutrientData.map((micro, idx) => {
                const status = getMicroStatus(micro.value, micro.optimal);
                return (
                  <div key={idx} className="bg-[#0b1f10] p-4 rounded-lg text-center">
                    <p className="text-green-300 text-sm mb-2">{micro.name}</p>
                    <p className="text-2xl font-bold text-white">{micro.value} <span className="text-xs text-gray-400">{micro.unit}</span></p>
                    <p className={`text-sm font-medium ${status.color} mt-1`}>{status.status}</p>
                    <div className="w-full bg-[#0b1a10] rounded-full h-1 mt-2">
                      <div 
                        className={`rounded-full h-1 ${status.status === 'Sufficient' ? 'bg-green-500' : status.status === 'Moderate' ? 'bg-yellow-500' : 'bg-red-500'}`}
                        style={{ width: `${(micro.value / micro.optimal) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* AI Recommendations */}
        <div className="rounded-2xl bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 hover:border-green-700 transition lg:col-span-2">
          <div className="p-5 border-b border-green-900">
            <div className="flex items-center gap-2">
              <Leaf className="w-5 h-5 text-green-500" />
              <h2 className="text-xl font-semibold text-white">AI Recommendations</h2>
            </div>
          </div>
          <div className="p-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gradient-to-r from-green-900/20 to-transparent p-4 rounded-lg border-l-4 border-green-500">
                <p className="text-green-300 text-sm mb-2">🌱 Best Crops</p>
                <div className="flex flex-wrap gap-2">
                  {(recs.best_crops || ['Rice', 'Wheat', 'Maize']).map((crop, idx) => (
                    <span key={idx} className="px-3 py-1 bg-green-900/50 text-green-300 rounded-full text-sm">
                      {crop}
                    </span>
                  ))}
                </div>
              </div>
              
              <div className="bg-gradient-to-r from-blue-900/20 to-transparent p-4 rounded-lg border-l-4 border-blue-500">
                <p className="text-green-300 text-sm mb-2">🧪 Soil Treatment</p>
                <p className="text-white font-medium">{recs.soil_treatment || 'Add organic compost and gypsum'}</p>
              </div>
              
              <div className="bg-gradient-to-r from-yellow-900/20 to-transparent p-4 rounded-lg border-l-4 border-yellow-500">
                <p className="text-green-300 text-sm mb-2">💊 Fertilizer Plan</p>
                <p className="text-white font-medium">{recs.fertilizer_plan || '150-60-40 NPK + ZnSO4 25kg/ha'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-6 flex gap-3">
        <button 
          onClick={() => fetchSoilData()}
          className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white transition"
        >
          Refresh Data
        </button>
        <button 
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition"
          onClick={() => window.print()}
        >
          Export Report
        </button>
      </div>
    </div>
  );
}
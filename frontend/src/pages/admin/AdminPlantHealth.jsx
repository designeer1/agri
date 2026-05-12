import { useEffect, useState } from 'react';
import api from '../../api/client';
import { 
  Sprout, 
  Activity, 
  AlertTriangle, 
  Lightbulb,
  Droplets,
  Leaf,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  CheckCircle,
  Loader
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadialBarChart,
  RadialBar,
  Cell
} from 'recharts';

export default function AdminPlantHealth() {
  const [cropDetails, setCropDetails] = useState({});
  const [metrics, setMetrics] = useState({});
  const [indicators, setIndicators] = useState({});
  const [suggestions, setSuggestions] = useState({});
  const [loading, setLoading] = useState(true);
  const [historicalData, setHistoricalData] = useState([]);
  const [selectedFarmer, setSelectedFarmer] = useState('all');
  const [farmersList, setFarmersList] = useState([]);

  useEffect(() => {
    fetchPlantHealthData();
  }, [selectedFarmer]);

  const fetchPlantHealthData = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams({ farmerId: selectedFarmer }).toString();
      
      const [cd, m, d, s, hist, farmers] = await Promise.all([
        api.get(`/admin/plant-health/crop-details?${queryParams}`).catch(() => ({ data: {} })),
        api.get(`/admin/plant-health/metrics?${queryParams}`).catch(() => ({ data: {} })),
        api.get(`/admin/plant-health/disease-indicators?${queryParams}`).catch(() => ({ data: {} })),
        api.get(`/admin/plant-health/ai-suggestions?${queryParams}`).catch(() => ({ data: {} })),
        api.get(`/admin/plant-health/historical-data?${queryParams}`).catch(() => ({ data: [] })),
        api.get('/admin/farmers-list').catch(() => ({ data: [] }))
      ]);
      
      setCropDetails(cd.data);
      setMetrics(m.data);
      setIndicators(d.data);
      setSuggestions(s.data);
      setHistoricalData(hist.data);
      setFarmersList(farmers.data);
    } catch (err) {
      console.error('Error fetching plant health data:', err);
    } finally {
      setLoading(false);
    }
  };

  const getHealthStatusColor = (score) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getHealthStatusText = (score) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Moderate';
    return 'Critical';
  };

  const getRiskColor = (risk) => {
    if (risk >= 70) return 'bg-red-500';
    if (risk >= 40) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const healthData = [
    { name: 'Health Score', value: metrics.health_score || 0, fill: '#22c55e' }
  ];

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-[#0b1a10]">
      <div className="text-center">
        <Loader className="w-12 h-12 text-green-500 animate-spin mx-auto mb-4" />
        <p className="text-green-300">Loading Plant Health Data...</p>
      </div>
    </div>
  );

  return (
    <div className="p-6 bg-[#0b1a10] min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Plant Health Monitoring</h1>
          <p className="text-gray-400 mt-1">Real-time crop health analysis and AI recommendations</p>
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
        
        {/* Crop Details Card */}
        <div className="rounded-2xl bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 hover:border-green-700 transition">
          <div className="p-5 border-b border-green-900">
            <div className="flex items-center gap-2">
              <Sprout className="w-5 h-5 text-green-500" />
              <h2 className="text-xl font-semibold text-white">Crop Details</h2>
            </div>
          </div>
          <div className="p-5">
            <div className="space-y-3">
              <div className="bg-[#0b1f10] p-3 rounded-lg">
                <p className="text-green-300 text-sm">Crop Name</p>
                <p className="text-white text-lg font-semibold">{cropDetails.crop_name || 'Rice'}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#0b1f10] p-3 rounded-lg">
                  <p className="text-green-300 text-sm">Variety</p>
                  <p className="text-white font-semibold">{cropDetails.variety || 'BPT 5204'}</p>
                </div>
                <div className="bg-[#0b1f10] p-3 rounded-lg">
                  <p className="text-green-300 text-sm">Growth Stage</p>
                  <p className="text-white font-semibold">{cropDetails.growth_stage || 'Flowering'}</p>
                </div>
              </div>
              <div className="bg-[#0b1f10] p-3 rounded-lg">
                <p className="text-green-300 text-sm">Sowing Date</p>
                <p className="text-white font-semibold">{cropDetails.sowing_date || '2025-06-15'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Health Metrics Card */}
        <div className="rounded-2xl bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 hover:border-green-700 transition">
          <div className="p-5 border-b border-green-900">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-green-500" />
              <h2 className="text-xl font-semibold text-white">Health Metrics</h2>
            </div>
          </div>
          <div className="p-5">
            {/* Health Score Gauge */}
            <div className="mb-6 text-center">
              <ResponsiveContainer width="100%" height={180}>
                <RadialBarChart 
                  cx="50%" 
                  cy="50%" 
                  innerRadius="60%" 
                  outerRadius="80%" 
                  data={healthData} 
                  startAngle={180} 
                  endAngle={0}
                >
                  <RadialBar 
                    minAngle={15} 
                    label={{ position: 'insideStart', fill: '#fff', formatter: () => `${metrics.health_score || 0}%` }} 
                    background 
                    clockWise 
                    dataKey="value"
                  />
                  <Cell fill={metrics.health_score >= 70 ? '#22c55e' : metrics.health_score >= 40 ? '#eab308' : '#ef4444'} />
                </RadialBarChart>
              </ResponsiveContainer>
              <p className="text-2xl font-bold text-white mt-2">
                {metrics.health_score || 0}%
              </p>
              <p className={`text-sm font-medium ${getHealthStatusColor(metrics.health_score || 0)}`}>
                {getHealthStatusText(metrics.health_score || 0)} Health
              </p>
            </div>

            {/* Other Metrics */}
            <div className="space-y-3">
              <div className="bg-[#0b1f10] p-3 rounded-lg">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Leaf className="w-4 h-4 text-green-400" />
                    <p className="text-green-300 text-sm">Leaf Color Index</p>
                  </div>
                  <p className="text-white font-semibold">{metrics.leaf_color_index || 65}%</p>
                </div>
                <div className="w-full bg-[#0b1a10] rounded-full h-2 mt-2">
                  <div className="bg-green-500 rounded-full h-2" style={{ width: `${metrics.leaf_color_index || 65}%` }}></div>
                </div>
              </div>
              
              <div className="bg-[#0b1f10] p-3 rounded-lg">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-yellow-400" />
                    <p className="text-green-300 text-sm">Nutrient Stress</p>
                  </div>
                  <p className={`font-semibold ${metrics.nutrient_stress === 'High' ? 'text-red-400' : metrics.nutrient_stress === 'Medium' ? 'text-yellow-400' : 'text-green-400'}`}>
                    {metrics.nutrient_stress || 'Low'}
                  </p>
                </div>
              </div>
              
              <div className="bg-[#0b1f10] p-3 rounded-lg">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Droplets className="w-4 h-4 text-blue-400" />
                    <p className="text-green-300 text-sm">Moisture Stress</p>
                  </div>
                  <p className={`font-semibold ${metrics.moisture_stress === 'High' ? 'text-red-400' : metrics.moisture_stress === 'Medium' ? 'text-yellow-400' : 'text-green-400'}`}>
                    {metrics.moisture_stress || 'Moderate'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Disease Indicators Card */}
        <div className="rounded-2xl bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 hover:border-green-700 transition">
          <div className="p-5 border-b border-green-900">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              <h2 className="text-xl font-semibold text-white">Disease Indicators</h2>
            </div>
          </div>
          <div className="p-5">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <p className="text-green-300 text-sm">Fungus Risk</p>
                  <p className={`font-semibold ${(indicators.fungus_risk || 34) >= 70 ? 'text-red-400' : (indicators.fungus_risk || 34) >= 40 ? 'text-yellow-400' : 'text-green-400'}`}>
                    {indicators.fungus_risk || 34}%
                  </p>
                </div>
                <div className="w-full bg-[#0b1a10] rounded-full h-2">
                  <div 
                    className={`${getRiskColor(indicators.fungus_risk || 34)} rounded-full h-2 transition-all duration-500`} 
                    style={{ width: `${indicators.fungus_risk || 34}%` }}
                  ></div>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between mb-2">
                  <p className="text-green-300 text-sm">Pest Risk</p>
                  <p className={`font-semibold ${(indicators.pest_risk || 52) >= 70 ? 'text-red-400' : (indicators.pest_risk || 52) >= 40 ? 'text-yellow-400' : 'text-green-400'}`}>
                    {indicators.pest_risk || 52}%
                  </p>
                </div>
                <div className="w-full bg-[#0b1a10] rounded-full h-2">
                  <div 
                    className={`${getRiskColor(indicators.pest_risk || 52)} rounded-full h-2 transition-all duration-500`} 
                    style={{ width: `${indicators.pest_risk || 52}%` }}
                  ></div>
                </div>
              </div>
              
              <div className="bg-[#0b1f10] p-3 rounded-lg mt-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Leaf className="w-4 h-4 text-yellow-400" />
                    <p className="text-green-300 text-sm">Yellowing Detection</p>
                  </div>
                  {indicators.yellowing_detection ? (
                    <div className="flex items-center gap-1 text-red-400">
                      <AlertCircle className="w-4 h-4" />
                      <span className="font-semibold">Detected</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 text-green-400">
                      <CheckCircle className="w-4 h-4" />
                      <span className="font-semibold">Not Detected</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* AI Suggestions Card */}
        <div className="rounded-2xl bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 hover:border-green-700 transition">
          <div className="p-5 border-b border-green-900">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-yellow-500" />
              <h2 className="text-xl font-semibold text-white">AI Suggestions</h2>
            </div>
          </div>
          <div className="p-5">
            <div className="space-y-3">
              <div className="bg-gradient-to-r from-green-900/20 to-transparent p-4 rounded-lg border-l-4 border-green-500">
                <p className="text-green-300 text-sm mb-1">💡 Fertilizer Recommendation</p>
                <p className="text-white font-medium">{suggestions.fertilizer_recommendation || 'Apply 50kg Urea + 25kg DAP per acre'}</p>
              </div>
              
              <div className="bg-gradient-to-r from-blue-900/20 to-transparent p-4 rounded-lg border-l-4 border-blue-500">
                <p className="text-green-300 text-sm mb-1">🌿 Spray Suggestion</p>
                <p className="text-white font-medium">{suggestions.spray_suggestion || 'Neem oil 2ml/L + Garlic extract spray'}</p>
              </div>
              
              <div className="bg-gradient-to-r from-purple-900/20 to-transparent p-4 rounded-lg border-l-4 border-purple-500">
                <p className="text-green-300 text-sm mb-1">📋 Recovery Plan</p>
                <p className="text-white font-medium">{suggestions.recovery_plan || 'Improve drainage, apply fungicide, reduce irrigation frequency'}</p>
                <div className="mt-2 flex gap-2 flex-wrap">
                  <span className="text-xs px-2 py-1 bg-green-900/50 text-green-300 rounded-full">Apply within 2 days</span>
                  <span className="text-xs px-2 py-1 bg-yellow-900/50 text-yellow-300 rounded-full">Monitor daily</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Historical Health Trends */}
      {historicalData.length > 0 && (
        <div className="mt-6 rounded-2xl bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 p-5">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-green-500" />
            Historical Health Trends
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={historicalData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a3a24" />
              <XAxis dataKey="date" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#06170a', border: '1px solid #1a3a24' }}
                labelStyle={{ color: '#fff' }}
              />
              <Line type="monotone" dataKey="health_score" stroke="#22c55e" strokeWidth={2} />
              <Line type="monotone" dataKey="moisture" stroke="#3b82f6" strokeWidth={2} />
              <Line type="monotone" dataKey="nutrients" stroke="#eab308" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-6 flex gap-3">
        <button 
          onClick={() => fetchPlantHealthData()}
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
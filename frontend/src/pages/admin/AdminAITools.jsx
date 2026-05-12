import { useEffect, useState } from 'react';
import api from '../../api/client';
import { 
  TrendingUp, 
  Target, 
  Activity, 
  Droplets, 
  Mic, 
  Loader,
  BarChart3,
  PieChart as PieChartIcon,
  LineChart
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, PieChart, Pie, Cell, LineChart as ReLineChart, Line,
  AreaChart, Area
} from 'recharts';

export default function AdminAITools() {
  const [cropStats, setCropStats] = useState(null);
  const [yieldStats, setYieldStats] = useState(null);
  const [diseaseStats, setDiseaseStats] = useState(null);
  const [soilStats, setSoilStats] = useState(null);
  const [voiceStats, setVoiceStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('last30days');

  useEffect(() => {
    fetchAllData();
  }, [timeRange]);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams({ timeRange }).toString();
      
      const [crop, yield_, disease, soil, voice] = await Promise.all([
        api.get(`/admin/ai-tools/crop-advisor?${queryParams}`).catch(() => ({ data: {} })),
        api.get(`/admin/ai-tools/yield-predictor?${queryParams}`).catch(() => ({ data: {} })),
        api.get(`/admin/ai-tools/disease-ai?${queryParams}`).catch(() => ({ data: {} })),
        api.get(`/admin/ai-tools/soil-intelligence?${queryParams}`).catch(() => ({ data: {} })),
        api.get(`/admin/ai-tools/voice-ai?${queryParams}`).catch(() => ({ data: {} }))
      ]);
      
      setCropStats(crop.data);
      setYieldStats(yield_.data);
      setDiseaseStats(disease.data);
      setSoilStats(soil.data);
      setVoiceStats(voice.data);
    } catch (err) { 
      console.error('Error fetching AI tools data:', err); 
    } finally { 
      setLoading(false); 
    }
  };

  const COLORS = ['#22c55e', '#eab308', '#3b82f6', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316'];

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-[#0b1a10]">
      <div className="text-center">
        <Loader className="w-12 h-12 text-green-500 animate-spin mx-auto mb-4" />
        <p className="text-green-300">Loading AI Tools Analytics...</p>
      </div>
    </div>
  );

  return (
    <div className="p-6 bg-[#0b1a10] min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white">AI Tools Analytics</h1>
          <p className="text-gray-400 mt-1">Performance metrics for all AI-powered features</p>
        </div>
        <div>
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-4 py-2 rounded-lg bg-[#0b1f10] border border-green-800 text-white"
          >
            <option value="today">Today</option>
            <option value="last7days">Last 7 Days</option>
            <option value="last30days">Last 30 Days</option>
            <option value="last90days">Last 90 Days</option>
            <option value="thisyear">This Year</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Crop Advisor */}
        <div className="rounded-2xl bg-[#06170a] border border-green-950 p-5 hover:border-green-800 transition">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-6 h-6 text-green-500" />
            <h2 className="text-xl font-semibold text-white">Crop Advisor</h2>
          </div>
          
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="bg-[#0b1f10] p-4 rounded-xl text-center">
              <div className="text-3xl font-bold text-blue-400">{cropStats?.recommendation_count || 0}</div>
              <div className="text-sm text-gray-300 mt-1">Total Recommendations</div>
            </div>
            <div className="bg-[#0b1f10] p-4 rounded-xl text-center">
              <div className="text-xl font-bold text-yellow-400 truncate">{cropStats?.most_recommended_crop || 'N/A'}</div>
              <div className="text-sm text-gray-300 mt-1">Most Recommended Crop</div>
            </div>
          </div>
          
          {/* Top Recommended Crops Chart */}
          {cropStats?.top_crops?.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-green-300 mb-3">Top Recommended Crops</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={cropStats.top_crops}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a3a24" />
                  <XAxis dataKey="crop" stroke="#9ca3af" fontSize={12} />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#06170a', border: '1px solid #1a3a24' }}
                  />
                  <Bar dataKey="count" fill="#22c55e" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Yield Predictor */}
        <div className="rounded-2xl bg-[#06170a] border border-green-950 p-5 hover:border-green-800 transition">
          <div className="flex items-center gap-2 mb-4">
            <Target className="w-6 h-6 text-green-500" />
            <h2 className="text-xl font-semibold text-white">Yield Predictor</h2>
          </div>
          
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="bg-[#0b1f10] p-4 rounded-xl text-center">
              <div className="text-3xl font-bold text-purple-400">{yieldStats?.prediction_accuracy || 0}%</div>
              <div className="text-sm text-gray-300 mt-1">Prediction Accuracy</div>
              <div className="w-full bg-[#0b1a10] rounded-full h-2 mt-2">
                <div className="bg-purple-500 rounded-full h-2" style={{ width: `${yieldStats?.prediction_accuracy || 0}%` }}></div>
              </div>
            </div>
            <div className="bg-[#0b1f10] p-4 rounded-xl text-center">
              <div className="text-3xl font-bold text-green-400">{yieldStats?.avg_yield_forecast || 0} t/ha</div>
              <div className="text-sm text-gray-300 mt-1">Avg Yield Forecast</div>
            </div>
          </div>
          
          {/* Yield Trends */}
          {yieldStats?.yield_trends?.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-green-300 mb-3">Yield Trends Over Time</h3>
              <ResponsiveContainer width="100%" height={200}>
                <ReLineChart data={yieldStats.yield_trends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a3a24" />
                  <XAxis dataKey="month" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#06170a', border: '1px solid #1a3a24' }}
                  />
                  <Line type="monotone" dataKey="yield" stroke="#22c55e" strokeWidth={2} />
                </ReLineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Disease AI */}
        <div className="rounded-2xl bg-[#06170a] border border-green-950 p-5 hover:border-green-800 transition">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-6 h-6 text-green-500" />
            <h2 className="text-xl font-semibold text-white">Disease AI</h2>
          </div>
          
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="bg-[#0b1f10] p-4 rounded-xl text-center">
              <div className="text-3xl font-bold text-red-400">{diseaseStats?.total_disease_scans || 0}</div>
              <div className="text-sm text-gray-300 mt-1">Total Disease Scans</div>
            </div>
            <div className="bg-[#0b1f10] p-4 rounded-xl text-center">
              <div className="text-2xl font-bold text-yellow-400">{diseaseStats?.disease_types_detected || 0}</div>
              <div className="text-sm text-gray-300 mt-1">Disease Types Detected</div>
            </div>
          </div>
          
          {/* Disease Types Distribution */}
          {diseaseStats?.disease_types?.length > 0 && (
            <div className="mb-4">
              <h3 className="text-sm font-medium text-green-300 mb-3">Disease Types Distribution</h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={diseaseStats.disease_types}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {diseaseStats.disease_types.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#06170a', border: '1px solid #1a3a24' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
          
          {/* Severity Trends */}
          {diseaseStats?.severity_trends?.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-green-300 mb-3">Severity Trends</h3>
              <div className="flex gap-2 flex-wrap">
                {diseaseStats.severity_trends.map((s, idx) => (
                  <div key={idx} className="flex-1 bg-[#0b1f10] p-2 rounded-lg text-center">
                    <div className={`text-lg font-bold ${
                      s.severity === 'High' ? 'text-red-400' :
                      s.severity === 'Medium' ? 'text-yellow-400' : 'text-green-400'
                    }`}>
                      {s.count}
                    </div>
                    <div className="text-xs text-gray-400">{s.severity} Severity</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Soil Intelligence */}
        <div className="rounded-2xl bg-[#06170a] border border-green-950 p-5 hover:border-green-800 transition">
          <div className="flex items-center gap-2 mb-4">
            <Droplets className="w-6 h-6 text-green-500" />
            <h2 className="text-xl font-semibold text-white">Soil Intelligence</h2>
          </div>
          
          <div className="bg-[#0b1f10] p-4 rounded-xl mb-4">
            <div className="text-2xl font-bold text-blue-400">{soilStats?.soil_recommendations || 0}</div>
            <div className="text-sm text-gray-300">Soil Recommendations Generated</div>
          </div>
          
          {/* Nutrient Deficiency Analysis */}
          {soilStats?.nutrient_deficiency_analysis && (
            <div>
              <h3 className="text-sm font-medium text-green-300 mb-3">Nutrient Deficiency Analysis</h3>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-300">Nitrogen (N)</span>
                    <span className="text-red-400">{soilStats.nutrient_deficiency_analysis.N}% Deficient</span>
                  </div>
                  <div className="w-full bg-[#0b1a10] rounded-full h-2">
                    <div className="bg-red-500 rounded-full h-2" style={{ width: `${soilStats.nutrient_deficiency_analysis.N}%` }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-300">Phosphorus (P)</span>
                    <span className="text-yellow-400">{soilStats.nutrient_deficiency_analysis.P}% Deficient</span>
                  </div>
                  <div className="w-full bg-[#0b1a10] rounded-full h-2">
                    <div className="bg-yellow-500 rounded-full h-2" style={{ width: `${soilStats.nutrient_deficiency_analysis.P}%` }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-300">Potassium (K)</span>
                    <span className="text-orange-400">{soilStats.nutrient_deficiency_analysis.K}% Deficient</span>
                  </div>
                  <div className="w-full bg-[#0b1a10] rounded-full h-2">
                    <div className="bg-orange-500 rounded-full h-2" style={{ width: `${soilStats.nutrient_deficiency_analysis.K}%` }}></div>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* Soil Type Distribution */}
          {soilStats?.soil_type_distribution?.length > 0 && (
            <div className="mt-4">
              <h3 className="text-sm font-medium text-green-300 mb-3">Soil Type Distribution</h3>
              <div className="space-y-2">
                {soilStats.soil_type_distribution.map((soil, idx) => (
                  <div key={idx} className="flex justify-between items-center p-2 bg-[#0b1f10] rounded-lg">
                    <span className="text-white">{soil.type}</span>
                    <span className="text-green-300">{soil.percentage}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Voice AI - Full Width */}
        <div className="rounded-2xl bg-[#06170a] border border-green-950 p-5 col-span-1 lg:col-span-2 hover:border-green-800 transition">
          <div className="flex items-center gap-2 mb-4">
            <Mic className="w-6 h-6 text-green-500" />
            <h2 className="text-xl font-semibold text-white">Voice AI</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-[#0b1f10] p-4 rounded-xl text-center">
              <div className="text-3xl font-bold text-blue-400">{voiceStats?.voice_requests || 0}</div>
              <div className="text-sm text-gray-300 mt-1">Total Voice Requests</div>
            </div>
            <div className="bg-[#0b1f10] p-4 rounded-xl text-center">
              <div className="text-2xl font-bold text-green-400">{voiceStats?.languages_used || 0}</div>
              <div className="text-sm text-gray-300 mt-1">Languages Used</div>
            </div>
            <div className="bg-[#0b1f10] p-4 rounded-xl text-center">
              <div className="text-3xl font-bold text-purple-400">{voiceStats?.avg_response_time || 0}s</div>
              <div className="text-sm text-gray-300 mt-1">Avg Response Time</div>
            </div>
          </div>
          
          {/* Languages Distribution */}
          {voiceStats?.languages_distribution?.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-medium text-green-300 mb-3">Languages Distribution</h3>
                <div className="space-y-2">
                  {voiceStats.languages_distribution.map((lang, idx) => (
                    <div key={idx} className="flex justify-between items-center p-2 bg-[#0b1f10] rounded-lg">
                      <span className="text-white">{lang.language}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-green-300">{lang.count} requests</span>
                        <div className="w-24 bg-[#0b1a10] rounded-full h-2">
                          <div 
                            className="bg-green-500 rounded-full h-2" 
                            style={{ width: `${(lang.count / voiceStats.languages_distribution[0].count) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Voice Usage Trends */}
              {voiceStats?.voice_usage_trends?.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-green-300 mb-3">Voice Usage Trends</h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <AreaChart data={voiceStats.voice_usage_trends}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1a3a24" />
                      <XAxis dataKey="date" stroke="#9ca3af" />
                      <YAxis stroke="#9ca3af" />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#06170a', border: '1px solid #1a3a24' }}
                      />
                      <Area type="monotone" dataKey="requests" stroke="#22c55e" fill="#22c55e" fillOpacity={0.3} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
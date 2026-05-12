import { useEffect, useState } from 'react';
import api from '../../api/client';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, 
  ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell,
  AreaChart, Area
} from 'recharts';
import { Calendar, Filter, Download, TrendingUp, Users, Brain, DollarSign } from 'lucide-react';

export default function AdminAnalytics() {
  const [cropData, setCropData] = useState(null);
  const [farmerData, setFarmerData] = useState(null);
  const [revenueData, setRevenueData] = useState(null);
  const [aiData, setAiData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Filter states
  const [filters, setFilters] = useState({
    dateRange: 'last30days',
    crop: '',
    country: '',
    state: ''
  });
  const [cropsList, setCropsList] = useState([]);
  const [countriesList, setCountriesList] = useState([]);
  const [statesList, setStatesList] = useState([]);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchFiltersData();
    fetchAnalyticsData();
  }, [filters]);

  const fetchFiltersData = async () => {
    try {
      const [cropsRes, countriesRes] = await Promise.all([
        api.get('/admin/analytics/crops-list').catch(() => ({ data: [] })),
        api.get('/admin/analytics/countries-list').catch(() => ({ data: [] }))
      ]);
      setCropsList(cropsRes.data || []);
      setCountriesList(countriesRes.data || []);
    } catch (error) {
      console.error('Error fetching filters data:', error);
    }
  };

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams(filters).toString();
      
      const [cropRes, farmerRes, revenueRes, aiRes] = await Promise.all([
        api.get(`/admin/analytics/crop?${queryParams}`).catch(() => ({ data: {} })),
        api.get(`/admin/analytics/farmer?${queryParams}`).catch(() => ({ data: {} })),
        api.get(`/admin/analytics/revenue?${queryParams}`).catch(() => ({ data: {} })),
        api.get(`/admin/analytics/ai?${queryParams}`).catch(() => ({ data: {} }))
      ]);
      
      setCropData(cropRes.data);
      setFarmerData(farmerRes.data);
      setRevenueData(revenueRes.data);
      setAiData(aiRes.data);
      
      // Update states list when country changes
      if (filters.country && farmerRes.data?.states_for_country) {
        setStatesList(farmerRes.data.states_for_country);
      }
    } catch (err) {
      console.error('Analytics fetch error', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    if (key === 'country') {
      setFilters(prev => ({ ...prev, state: '' }));
    }
  };

  const resetFilters = () => {
    setFilters({
      dateRange: 'last30days',
      crop: '',
      country: '',
      state: ''
    });
  };

  const exportData = () => {
    const exportData = {
      crop_analytics: cropData,
      farmer_analytics: farmerData,
      revenue_analytics: revenueData,
      ai_analytics: aiData,
      filters: filters,
      exported_at: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics_export_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const COLORS = ['#22c55e', '#eab308', '#3b82f6', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316'];

  if (loading) return <div className="text-center py-10 text-green-300">Loading analytics...</div>;

  return (
    <div className="p-6 bg-[#0b1a10] min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Analytics Dashboard</h1>
          <p className="text-gray-400 mt-1">Comprehensive insights into your platform's performance</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0b1f10] border border-green-800 text-white hover:bg-green-900/30 transition"
          >
            <Filter className="w-4 h-4" />
            Filters
          </button>
          <button
            onClick={exportData}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-600 hover:bg-green-700 text-white transition"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-[#06170a] border border-green-800 rounded-xl p-5 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-white">Filters</h3>
            <button onClick={resetFilters} className="text-sm text-green-400 hover:text-green-300">Reset All</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Date Range</label>
              <select
                value={filters.dateRange}
                onChange={(e) => handleFilterChange('dateRange', e.target.value)}
                className="w-full p-2 rounded-lg bg-[#0b1f10] border border-green-800 text-white"
              >
                <option value="today">Today</option>
                <option value="last7days">Last 7 Days</option>
                <option value="last30days">Last 30 Days</option>
                <option value="last90days">Last 90 Days</option>
                <option value="thisyear">This Year</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Crop</label>
              <select
                value={filters.crop}
                onChange={(e) => handleFilterChange('crop', e.target.value)}
                className="w-full p-2 rounded-lg bg-[#0b1f10] border border-green-800 text-white"
              >
                <option value="">All Crops</option>
                {cropsList.map(crop => (
                  <option key={crop} value={crop}>{crop}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Country</label>
              <select
                value={filters.country}
                onChange={(e) => handleFilterChange('country', e.target.value)}
                className="w-full p-2 rounded-lg bg-[#0b1f10] border border-green-800 text-white"
              >
                <option value="">All Countries</option>
                {countriesList.map(country => (
                  <option key={country} value={country}>{country}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">State</label>
              <select
                value={filters.state}
                onChange={(e) => handleFilterChange('state', e.target.value)}
                className="w-full p-2 rounded-lg bg-[#0b1f10] border border-green-800 text-white"
                disabled={!filters.country}
              >
                <option value="">All States</option>
                {statesList.map(state => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Crop Analytics */}
      <div className="rounded-2xl bg-[#06170a] border border-green-950 p-5 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-green-500" />
          <h2 className="text-xl font-semibold text-white">Crop Analytics</h2>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Recommended Crops */}
          <div>
            <h3 className="font-medium text-green-300 mb-3">Top Recommended Crops</h3>
            {cropData?.top_recommended_crops?.length > 0 ? (
              <div className="space-y-2">
                {cropData.top_recommended_crops.map((c, idx) => (
                  <div key={c.crop} className="flex justify-between items-center p-2 bg-[#0b1f10] rounded-lg">
                    <div className="flex items-center gap-2">
                      <span className="text-green-400 font-bold">#{idx + 1}</span>
                      <span className="text-white">{c.crop}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-green-300">{c.count} recommendations</span>
                      <div className="w-24 bg-[#0b1a10] rounded-full h-2">
                        <div 
                          className="bg-green-500 rounded-full h-2" 
                          style={{ width: `${(c.count / cropData.top_recommended_crops[0].count) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-400">No data available</p>
            )}
          </div>
          
          {/* Crop Prediction & Failure */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#0b1f10] p-4 rounded-xl text-center">
              <div className="text-3xl font-bold text-green-400">{cropData?.crop_prediction_accuracy || 0}%</div>
              <div className="text-sm text-gray-300 mt-1">Prediction Accuracy</div>
              <div className="w-full bg-[#0b1a10] rounded-full h-2 mt-2">
                <div className="bg-green-500 rounded-full h-2" style={{ width: `${cropData?.crop_prediction_accuracy || 0}%` }}></div>
              </div>
            </div>
            <div className="bg-[#0b1f10] p-4 rounded-xl text-center">
              <div className="text-3xl font-bold text-yellow-400">{cropData?.crop_failure_rate || 0}%</div>
              <div className="text-sm text-gray-300 mt-1">Crop Failure Rate</div>
              <div className="w-full bg-[#0b1a10] rounded-full h-2 mt-2">
                <div className="bg-yellow-500 rounded-full h-2" style={{ width: `${cropData?.crop_failure_rate || 0}%` }}></div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Seasonal Trends Chart */}
        <div className="mt-6">
          <h3 className="font-medium text-green-300 mb-3">Seasonal Trends</h3>
          {cropData?.seasonal_trends?.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={cropData.seasonal_trends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a3a24" />
                <XAxis dataKey="season" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#06170a', border: '1px solid #1a3a24' }}
                  labelStyle={{ color: '#fff' }}
                />
                <Bar dataKey="crops" fill="#22c55e" />
                <Bar dataKey="plantings" fill="#3b82f6" />
                <Legend />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-center py-8">No seasonal trend data available</p>
          )}
        </div>
      </div>

      {/* Farmer Analytics */}
      <div className="rounded-2xl bg-[#06170a] border border-green-950 p-5 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-5 h-5 text-green-500" />
          <h2 className="text-xl font-semibold text-white">Farmer Analytics</h2>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Active Farmers & AI Tool */}
          <div>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-[#0b1f10] p-4 rounded-xl text-center">
                <div className="text-3xl font-bold text-blue-400">{farmerData?.active_farmers || 0}</div>
                <div className="text-sm text-gray-300 mt-1">Active Farmers</div>
              </div>
              <div className="bg-[#0b1f10] p-4 rounded-xl text-center">
                <div className="text-xl font-bold text-purple-400">{farmerData?.most_used_ai_tool?.action || 'N/A'}</div>
                <div className="text-sm text-gray-300 mt-1">Most Used AI Tool</div>
                {farmerData?.most_used_ai_tool?.count && (
                  <div className="text-xs text-gray-400 mt-1">{farmerData.most_used_ai_tool.count} uses</div>
                )}
              </div>
            </div>
          </div>
          
          {/* Region-wise Farmers */}
          <div>
            <h3 className="font-medium text-green-300 mb-3">Region-wise Farmers</h3>
            {farmerData?.region_wise_farmers?.length > 0 ? (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {farmerData.region_wise_farmers.map((r, idx) => (
                  <div key={r.region} className="flex justify-between items-center p-2 bg-[#0b1f10] rounded-lg">
                    <span className="text-white">{r.region || 'Unknown'}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-green-300">{r.count} farmers</span>
                      <div className="w-32 bg-[#0b1a10] rounded-full h-2">
                        <div 
                          className="bg-green-500 rounded-full h-2" 
                          style={{ width: `${(r.count / Math.max(...farmerData.region_wise_farmers.map(r => r.count))) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-400">No region data available</p>
            )}
          </div>
        </div>
      </div>

      {/* Revenue Analytics */}
      <div className="rounded-2xl bg-[#06170a] border border-green-950 p-5 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <DollarSign className="w-5 h-5 text-green-500" />
          <h2 className="text-xl font-semibold text-white">Revenue Analytics</h2>
        </div>
        
        {/* Monthly Revenue Chart */}
        <div className="mb-6">
          <h3 className="font-medium text-green-300 mb-3">Monthly Revenue</h3>
          {revenueData?.monthly_revenue?.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={revenueData.monthly_revenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a3a24" />
                <XAxis dataKey="month" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#06170a', border: '1px solid #1a3a24' }}
                  formatter={(value) => [`$${value}`, 'Revenue']}
                />
                <Area type="monotone" dataKey="revenue" stroke="#22c55e" fill="#22c55e" fillOpacity={0.3} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-center py-8">No revenue data available</p>
          )}
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Active Plans */}
          <div>
            <h3 className="font-medium text-green-300 mb-3">Active Plans</h3>
            {revenueData?.active_plans?.length > 0 ? (
              <div className="space-y-2">
                {revenueData.active_plans.map(plan => (
                  <div key={plan.plan} className="flex justify-between items-center p-3 bg-[#0b1f10] rounded-lg">
                    <span className="text-white font-medium">{plan.plan}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-green-300">{plan.count} subscribers</span>
                      <span className="text-yellow-400">${plan.revenue || 0}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-400">No plan data available</p>
            )}
          </div>
          
          {/* Country-wise Revenue */}
          <div>
            <h3 className="font-medium text-green-300 mb-3">Country-wise Revenue</h3>
            {revenueData?.country_wise_revenue?.length > 0 ? (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {revenueData.country_wise_revenue.map(country => (
                  <div key={country.country} className="flex justify-between items-center p-2 bg-[#0b1f10] rounded-lg">
                    <span className="text-white">{country.country}</span>
                    <span className="text-green-400 font-semibold">${country.revenue}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-400">No country revenue data available</p>
            )}
          </div>
        </div>
      </div>

      {/* AI Analytics */}
      <div className="rounded-2xl bg-[#06170a] border border-green-950 p-5">
        <div className="flex items-center gap-2 mb-4">
          <Brain className="w-5 h-5 text-green-500" />
          <h2 className="text-xl font-semibold text-white">AI Analytics</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-gradient-to-br from-[#0b1f10] to-[#06170a] p-5 rounded-xl border border-green-800 text-center">
            <div className="text-4xl font-bold text-blue-400">{aiData?.ai_requests_count || 0}</div>
            <div className="text-gray-300 mt-2">Total AI Requests</div>
            <div className="text-xs text-gray-500 mt-1">All time</div>
          </div>
          <div className="bg-gradient-to-br from-[#0b1f10] to-[#06170a] p-5 rounded-xl border border-green-800 text-center">
            <div className="text-4xl font-bold text-purple-400">{aiData?.disease_detection_accuracy || 0}%</div>
            <div className="text-gray-300 mt-2">Disease Detection Accuracy</div>
            <div className="w-full bg-[#0b1a10] rounded-full h-2 mt-2">
              <div className="bg-purple-500 rounded-full h-2" style={{ width: `${aiData?.disease_detection_accuracy || 0}%` }}></div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-[#0b1f10] to-[#06170a] p-5 rounded-xl border border-green-800 text-center">
            <div className="text-4xl font-bold text-green-400">{aiData?.voice_agent_usage || 0}</div>
            <div className="text-gray-300 mt-2">Voice Agent Interactions</div>
            <div className="text-xs text-gray-500 mt-1">Total sessions</div>
          </div>
        </div>
        
        {/* AI Usage Over Time Chart */}
        {aiData?.ai_usage_timeline?.length > 0 && (
          <div>
            <h3 className="font-medium text-green-300 mb-3">AI Usage Timeline</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={aiData.ai_usage_timeline}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a3a24" />
                <XAxis dataKey="date" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#06170a', border: '1px solid #1a3a24' }}
                />
                <Line type="monotone" dataKey="requests" stroke="#3b82f6" strokeWidth={2} />
                <Line type="monotone" dataKey="voice_usage" stroke="#22c55e" strokeWidth={2} />
                <Legend />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
import { useEffect, useState } from 'react';
import api from '../api/client';
import { 
  MapPin, 
  Sprout, 
  TrendingUp, 
  Cloud, 
  Heart, 
  Droplets,
  Sun,
  AlertTriangle,
  DollarSign,
  Activity,
  Calendar,
  Bell,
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
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export default function Dashboard() {
  const [dashboardData, setDashboardData] = useState({
    total_land: 0,
    active_crops: 0,
    yield_prediction: 0,
    weather_status: {},
    soil_health_score: 0,
    irrigation_status: {},
    today_weather: {},
    ai_crop_recommendation: [],
    disease_alerts: [],
    market_price_alerts: [],
    yield_trend: [],
    water_usage: [],
    crop_health: [],
    expense_vs_profit: [],
    recent_activity: [],
    market_price_updates: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 300000);
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [
        statsRes,
        weatherRes,
        soilRes,
        irrigationRes,
        recommendationsRes,
        alertsRes,
        marketRes,
        yieldTrendRes,
        waterUsageRes,
        cropHealthRes,
        financeRes,
        activityRes,
        marketUpdatesRes
      ] = await Promise.all([
        api.get('/user/dashboard/stats').catch(() => ({ data: {} })),
        api.get('/user/weather/current').catch(() => ({ data: {} })),
        api.get('/user/soil/health').catch(() => ({ data: {} })),
        api.get('/user/irrigation/status').catch(() => ({ data: {} })),
        api.get('/user/crops/recommendations').catch(() => ({ data: [] })),
        api.get('/user/alerts').catch(() => ({ data: [] })),
        api.get('/user/market/prices').catch(() => ({ data: [] })),
        api.get('/user/yield/trend').catch(() => ({ data: [] })),
        api.get('/user/water/usage').catch(() => ({ data: [] })),
        api.get('/user/crop/health').catch(() => ({ data: [] })),
        api.get('/user/finance/stats').catch(() => ({ data: [] })),
        api.get('/user/activity/recent').catch(() => ({ data: [] })),
        api.get('/user/market/updates').catch(() => ({ data: [] }))
      ]);

      setDashboardData({
        total_land: statsRes.data?.total_land || 0,
        active_crops: statsRes.data?.active_crops || 0,
        yield_prediction: statsRes.data?.yield_prediction || 0,
        weather_status: weatherRes.data || {},
        soil_health_score: soilRes.data?.health_score || 0,
        irrigation_status: irrigationRes.data || {},
        today_weather: weatherRes.data || {},
        ai_crop_recommendation: recommendationsRes.data || [],
        disease_alerts: alertsRes.data?.disease || [],
        market_price_alerts: alertsRes.data?.market || [],
        yield_trend: yieldTrendRes.data || [],
        water_usage: waterUsageRes.data || [],
        crop_health: cropHealthRes.data || [],
        expense_vs_profit: financeRes.data || [],
        recent_activity: activityRes.data || [],
        market_price_updates: marketUpdatesRes.data || []
      });
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data. Please refresh the page.');
    } finally {
      setLoading(false);
    }
  };

  const getWeatherIcon = (condition) => {
    if (condition?.toLowerCase().includes('sun')) return <Sun className="w-8 h-8 text-yellow-400" />;
    if (condition?.toLowerCase().includes('rain')) return <Droplets className="w-8 h-8 text-blue-400" />;
    if (condition?.toLowerCase().includes('cloud')) return <Cloud className="w-8 h-8 text-gray-400" />;
    return <Sun className="w-8 h-8 text-yellow-400" />;
  };

  const getSoilHealthColor = (score) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getSoilHealthBg = (score) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const COLORS = ['#22c55e', '#eab308', '#3b82f6', '#ef4444', '#8b5cf6'];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#0b1a10]">
        <div className="text-center">
          <Loader className="w-12 h-12 text-green-500 animate-spin mx-auto mb-4" />
          <p className="text-green-300">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#0b1a10]">
        <div className="text-center bg-red-900/20 p-8 rounded-2xl border border-red-800">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-300">{error}</p>
          <button 
            onClick={() => fetchDashboardData()}
            className="mt-4 px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white transition"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-[#0b1a10] min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-white">Farm Dashboard</h1>
        <p className="text-gray-400 mt-1">Welcome back! Here's your farm's real-time intelligence</p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
        <div className="bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 rounded-xl p-4 transition-all duration-300 hover:border-green-500 hover:shadow-lg hover:shadow-green-500/10 cursor-pointer">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Land</p>
              <p className="text-2xl font-bold text-white">{dashboardData.total_land} acres</p>
            </div>
            <MapPin className="w-8 h-8 text-green-500 opacity-70" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 rounded-xl p-4 transition-all duration-300 hover:border-green-500 hover:shadow-lg hover:shadow-green-500/10 cursor-pointer">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Active Crops</p>
              <p className="text-2xl font-bold text-white">{dashboardData.active_crops}</p>
            </div>
            <Sprout className="w-8 h-8 text-green-500 opacity-70" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 rounded-xl p-4 transition-all duration-300 hover:border-green-500 hover:shadow-lg hover:shadow-green-500/10 cursor-pointer">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Yield Prediction</p>
              <p className="text-2xl font-bold text-yellow-400">{dashboardData.yield_prediction} t/ha</p>
            </div>
            <TrendingUp className="w-8 h-8 text-yellow-500 opacity-70" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 rounded-xl p-4 transition-all duration-300 hover:border-green-500 hover:shadow-lg hover:shadow-green-500/10 cursor-pointer">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Weather Status</p>
              <div className="flex items-center gap-1">
                {getWeatherIcon(dashboardData.weather_status?.condition)}
                <p className="text-white font-semibold">{dashboardData.weather_status?.temp || '--'}°C</p>
              </div>
            </div>
            <Cloud className="w-8 h-8 text-blue-500 opacity-70" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 rounded-xl p-4 transition-all duration-300 hover:border-green-500 hover:shadow-lg hover:shadow-green-500/10 cursor-pointer">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Soil Health Score</p>
              <p className={`text-2xl font-bold ${getSoilHealthColor(dashboardData.soil_health_score)}`}>
                {dashboardData.soil_health_score}%
              </p>
            </div>
            <Heart className="w-8 h-8 text-red-500 opacity-70" />
          </div>
          <div className="w-full bg-[#0b1a10] rounded-full h-1 mt-2">
            <div className={`${getSoilHealthBg(dashboardData.soil_health_score)} rounded-full h-1 transition-all duration-500`} 
                 style={{ width: `${dashboardData.soil_health_score}%` }}></div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 rounded-xl p-4 transition-all duration-300 hover:border-green-500 hover:shadow-lg hover:shadow-green-500/10 cursor-pointer">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Irrigation Status</p>
              <p className="text-2xl font-bold text-blue-400">{dashboardData.irrigation_status?.status || 'Normal'}</p>
            </div>
            <Droplets className="w-8 h-8 text-blue-500 opacity-70" />
          </div>
        </div>
      </div>

      {/* Quick Insights */}
      <div className="mb-6">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Activity className="w-5 h-5 text-green-500" />
          Quick Insights
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Today's Weather */}
          <div className="bg-[#06170a] border border-green-900 rounded-xl p-4 transition-all duration-300 hover:border-green-500 hover:shadow-lg hover:shadow-green-500/10 cursor-pointer">
            <div className="flex items-center gap-3">
              {getWeatherIcon(dashboardData.today_weather?.condition)}
              <div>
                <p className="text-gray-400 text-sm">Today's Weather</p>
                <p className="text-white font-semibold">{dashboardData.today_weather?.condition || 'Sunny'}</p>
                <p className="text-sm text-gray-400">{dashboardData.today_weather?.humidity || 0}% humidity</p>
              </div>
            </div>
          </div>

          {/* AI Crop Recommendation */}
          <div className="bg-[#06170a] border border-green-900 rounded-xl p-4 transition-all duration-300 hover:border-green-500 hover:shadow-lg hover:shadow-green-500/10 cursor-pointer">
            <div className="flex items-center gap-3">
              <Sprout className="w-8 h-8 text-green-500" />
              <div>
                <p className="text-gray-400 text-sm">AI Crop Recommendation</p>
                <p className="text-white font-semibold">
                  {dashboardData.ai_crop_recommendation[0]?.crop || 'Wheat'}
                </p>
                <p className="text-sm text-green-400">
                  Confidence: {dashboardData.ai_crop_recommendation[0]?.confidence || 85}%
                </p>
              </div>
            </div>
          </div>

          {/* Disease Alert */}
          <div className="bg-[#06170a] border border-red-900 rounded-xl p-4 transition-all duration-300 hover:border-red-500 hover:shadow-lg hover:shadow-red-500/10 cursor-pointer">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-8 h-8 text-red-500" />
              <div>
                <p className="text-gray-400 text-sm">Disease Alert</p>
                <p className="text-red-400 font-semibold">
                  {dashboardData.disease_alerts.length > 0 ? 'Active' : 'No Alerts'}
                </p>
                {dashboardData.disease_alerts.length > 0 && (
                  <p className="text-sm text-red-300">{dashboardData.disease_alerts[0]?.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Market Price Alert */}
          <div className="bg-[#06170a] border border-yellow-900 rounded-xl p-4 transition-all duration-300 hover:border-yellow-500 hover:shadow-lg hover:shadow-yellow-500/10 cursor-pointer">
            <div className="flex items-center gap-3">
              <DollarSign className="w-8 h-8 text-yellow-500" />
              <div>
                <p className="text-gray-400 text-sm">Market Price Alert</p>
                <p className="text-yellow-400 font-semibold">
                  {dashboardData.market_price_alerts.length > 0 ? 'Price Change' : 'Stable'}
                </p>
                {dashboardData.market_price_alerts.length > 0 && (
                  <p className="text-sm text-yellow-300">{dashboardData.market_price_alerts[0]?.message}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Yield Trend */}
        <div className="bg-[#06170a] border border-green-900 rounded-xl p-5 transition-all duration-300 hover:border-green-500 hover:shadow-lg hover:shadow-green-500/10">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-green-500" />
            Yield Trend (Last 6 Months)
          </h3>
          {dashboardData.yield_trend.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={dashboardData.yield_trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a3a24" />
                <XAxis dataKey="month" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#06170a', border: '1px solid #1a3a24' }}
                />
                <Area type="monotone" dataKey="yield" stroke="#22c55e" fill="#22c55e" fillOpacity={0.3} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-300 flex items-center justify-center text-gray-400">No yield data available</div>
          )}
        </div>

        {/* Water Usage */}
        <div className="bg-[#06170a] border border-green-900 rounded-xl p-5 transition-all duration-300 hover:border-green-500 hover:shadow-lg hover:shadow-green-500/10">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Droplets className="w-4 h-4 text-blue-500" />
            Water Usage (Last 30 Days)
          </h3>
          {dashboardData.water_usage.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dashboardData.water_usage}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a3a24" />
                <XAxis dataKey="day" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#06170a', border: '1px solid #1a3a24' }}
                />
                <Bar dataKey="usage" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-300 flex items-center justify-center text-gray-400">No water usage data available</div>
          )}
        </div>

        {/* Crop Health */}
        <div className="bg-[#06170a] border border-green-900 rounded-xl p-5 transition-all duration-300 hover:border-green-500 hover:shadow-lg hover:shadow-green-500/10">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Heart className="w-4 h-4 text-red-500" />
            Crop Health Status
          </h3>
          {dashboardData.crop_health.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={dashboardData.crop_health}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {dashboardData.crop_health.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#06170a', border: '1px solid #1a3a24' }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-300 flex items-center justify-center text-gray-400">No crop health data available</div>
          )}
        </div>

        {/* Expense vs Profit */}
        <div className="bg-[#06170a] border border-green-900 rounded-xl p-5 transition-all duration-300 hover:border-green-500 hover:shadow-lg hover:shadow-green-500/10">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-yellow-500" />
            Expense vs Profit (Last 6 Months)
          </h3>
          {dashboardData.expense_vs_profit.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={dashboardData.expense_vs_profit}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a3a24" />
                <XAxis dataKey="month" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#06170a', border: '1px solid #1a3a24' }}
                  formatter={(value) => [`₹${value.toLocaleString()}`, '']}
                />
                <Line type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={2} />
                <Line type="monotone" dataKey="profit" stroke="#22c55e" strokeWidth={2} />
                <Legend />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-300 flex items-center justify-center text-gray-400">No financial data available</div>
          )}
        </div>
      </div>

      {/* Recent Activity & Market Updates */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="bg-[#06170a] border border-green-900 rounded-xl overflow-hidden transition-all duration-300 hover:border-green-500 hover:shadow-lg hover:shadow-green-500/10">
          <div className="p-5 border-b border-green-900">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-green-500" />
              Recent Activity
            </h3>
          </div>
          <div className="divide-y divide-green-900 max-h-400 overflow-y-auto">
            {dashboardData.recent_activity.length === 0 ? (
              <div className="p-8 text-center text-gray-400">No recent activity</div>
            ) : (
              dashboardData.recent_activity.map((activity, idx) => (
                <div key={idx} className="p-4 hover:bg-green-900/20 transition">
                  <div className="flex items-start gap-3">
                    <div className={`w-2 h-2 mt-2 rounded-full ${
                      activity.type === 'disease' ? 'bg-red-500' :
                      activity.type === 'advisory' ? 'bg-green-500' :
                      'bg-yellow-500'
                    }`} />
                    <div>
                      <p className="text-white">{activity.message}</p>
                      <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Market Price Updates */}
        <div className="bg-[#06170a] border border-green-900 rounded-xl overflow-hidden transition-all duration-300 hover:border-green-500 hover:shadow-lg hover:shadow-green-500/10">
          <div className="p-5 border-b border-green-900">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Bell className="w-4 h-4 text-yellow-500" />
              Market Price Updates
            </h3>
          </div>
          <div className="divide-y divide-green-900 max-h-400 overflow-y-auto">
            {dashboardData.market_price_updates.length === 0 ? (
              <div className="p-8 text-center text-gray-400">No market updates</div>
            ) : (
              dashboardData.market_price_updates.map((update, idx) => (
                <div key={idx} className="p-4 hover:bg-green-900/20 transition">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-white font-semibold">{update.crop}</p>
                      <p className="text-sm text-gray-400">Mandi: {update.market}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-green-400 font-bold">₹{update.price}/qtl</p>
                      {update.change && (
                        <p className={`text-xs ${update.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {update.change >= 0 ? '↑' : '↓'} {Math.abs(update.change)}%
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Last Refresh */}
      <div className="mt-6 text-right text-xs text-gray-500">
        Last updated: {new Date().toLocaleString()}
      </div>
    </div>
  );
}
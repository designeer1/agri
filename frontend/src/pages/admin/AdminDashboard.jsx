import { useEffect, useState } from 'react';
import api from '../../api/client';
import { 
  Users, 
  Sprout, 
  Eye, 
  Brain, 
  Scan, 
  Activity, 
  DollarSign, 
  Globe,
  TrendingUp,
  Calendar,
  Cloud,
  Wifi,
  AlertCircle,
  UserPlus,
  Scissors,
  TrendingUp as TrendingUpIcon,
  CreditCard
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    total_farmers: 0,
    total_crops: 0,
    total_visits: 0,
    total_ai_predictions: 0,
    total_disease_scans: 0,
    active_users: 0,
    revenue: 0,
    active_countries: 0,
    today_registrations: 0,
    ai_requests_today: 0,
    weather_alerts: 0,
    active_sessions: 0
  });
  
  const [farmerGrowth, setFarmerGrowth] = useState([]);
  const [cropDistribution, setCropDistribution] = useState([]);
  const [revenueAnalytics, setRevenueAnalytics] = useState([]);
  const [monthlyAIUsage, setMonthlyAIUsage] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllDashboardData();
  }, []);

  const fetchAllDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch users to get actual farmer count and recent farmers
      const usersRes = await api.get('/admin/users');
      const allUsers = usersRes.data;
      const farmers = allUsers.filter(u => u.role === 'user');
      const actualFarmersCount = farmers.length;
      
      // Get recent farmers (last 5 registrations)
      const recentFarmers = [...farmers]
        // .sort((a, b) => new Date(b.date_joined) - new Date(a.date_joined))
        .slice(0, 5)
        .map(farmer => ({
          type: 'farmer',
          message: `New farmer added: ${farmer.full_name || farmer.phone}`,
          details: `Phone: ${farmer.phone} | Country: ${farmer.country || 'N/A'} | State: ${farmer.state || 'N/A'}`,
          // time: new Date(farmer.date_joined).toLocaleString(),
          icon: '👨‍🌾',
          farmer: farmer
        }));
      
      // Fetch other stats
      const [statsRes, farmerGrowthRes, cropDistRes, revenueRes, aiUsageRes, scansRes, predictionsRes, subscriptionsRes] = await Promise.all([
        api.get('/admin/stats').catch(() => ({ data: {} })),
        api.get('/admin/dashboard/farmer-growth').catch(() => ({ data: [] })),
        api.get('/admin/dashboard/crop-distribution').catch(() => ({ data: [] })),
        api.get('/admin/dashboard/revenue-analytics').catch(() => ({ data: [] })),
        api.get('/admin/dashboard/ai-usage').catch(() => ({ data: [] })),
        api.get('/admin/plant-scans').catch(() => ({ data: [] })),
        api.get('/admin/yield-predictions').catch(() => ({ data: [] })),
        api.get('/admin/subscriptions').catch(() => ({ data: [] }))
      ]);
      
      // Get recent disease scans
      const recentScans = (scansRes.data || [])
        .slice(0, 3)
        .map(scan => ({
          type: 'scan',
          message: `Disease scan completed: ${scan.crop || 'Plant'} - ${scan.diagnosis || 'Analysis done'}`,
          details: `Severity: ${scan.severity || 'N/A'} | Confidence: ${(scan.confidence * 100).toFixed(1)}%`,
          time: new Date(scan.scanned_at).toLocaleString(),
          icon: '🔬'
        }));
      
      // Get recent yield predictions
      const recentPredictions = (predictionsRes.data || [])
        .slice(0, 3)
        .map(pred => ({
          type: 'prediction',
          message: `Yield prediction generated for ${pred.crop || 'crop'}`,
          details: `Predicted yield: ${pred.predicted_yield || 'N/A'} tons/hectare`,
          time: new Date(pred.created_at).toLocaleString(),
          icon: '📊'
        }));
      
      // Get recent subscriptions
      const recentSubscriptions = (subscriptionsRes.data || [])
        .slice(0, 3)
        .map(sub => ({
          type: 'subscription',
          message: `New subscription purchased: ${sub.plan || 'Pro Plan'}`,
          details: `User: ${sub.user?.full_name || sub.user?.phone || 'N/A'} | Amount: $${sub.amount || '0'}`,
          time: new Date(sub.purchased_at).toLocaleString(),
          icon: '💳'
        }));
      
      // Combine all activities and sort by time
      const allActivities = [
        ...recentFarmers,
        ...recentScans,
        ...recentPredictions,
        ...recentSubscriptions
      ].sort((a, b) => new Date(b.time) - new Date(a.time));
      
      // Get unique countries from farmers
      const uniqueCountries = [...new Set(farmers.map(f => f.country).filter(c => c))];
      
      setStats({
        total_farmers: actualFarmersCount,
        total_crops: statsRes.data?.total_crops || 0,
        total_visits: statsRes.data?.total_visits || 0,
        total_ai_predictions: statsRes.data?.total_ai_predictions || 0,
        total_disease_scans: statsRes.data?.total_disease_scans || scansRes.data?.length || 0,
        active_users: farmers.filter(f => f.is_active).length,
        revenue: statsRes.data?.revenue || 0,
        active_countries: uniqueCountries.length,
        today_registrations: statsRes.data?.today_registrations || 0,
        ai_requests_today: statsRes.data?.ai_requests_today || 0,
        weather_alerts: statsRes.data?.weather_alerts || 0,
        active_sessions: statsRes.data?.active_sessions || 0
      });
      
      setFarmerGrowth(Array.isArray(farmerGrowthRes.data) ? farmerGrowthRes.data : []);
      setCropDistribution(Array.isArray(cropDistRes.data) ? cropDistRes.data : []);
      setRevenueAnalytics(Array.isArray(revenueRes.data) ? revenueRes.data : []);
      setMonthlyAIUsage(Array.isArray(aiUsageRes.data) ? aiUsageRes.data : []);
      setRecentActivity(allActivities);
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#22c55e', '#eab308', '#3b82f6', '#ef4444', '#8b5cf6', '#ec4899'];

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="text-white text-xl">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-[#0b1a10] min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Admin Dashboard</h1>
        <p className="text-gray-400">Welcome back! Here's what's happening with your platform today.</p>
      </div>
      
      {/* Overview Cards - First Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 rounded-xl p-5 hover:border-green-700 transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Farmers</p>
              <p className="text-3xl font-bold text-white mt-1">{stats.total_farmers}</p>
            </div>
            <Users className="text-green-500 w-10 h-10 opacity-70" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 rounded-xl p-5 hover:border-green-700 transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Crops</p>
              <p className="text-3xl font-bold text-white mt-1">{stats.total_crops}</p>
            </div>
            <Sprout className="text-green-500 w-10 h-10 opacity-70" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 rounded-xl p-5 hover:border-green-700 transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Farm Visits</p>
              <p className="text-3xl font-bold text-white mt-1">{stats.total_visits}</p>
            </div>
            <Eye className="text-green-500 w-10 h-10 opacity-70" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 rounded-xl p-5 hover:border-green-700 transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total AI Predictions</p>
              <p className="text-3xl font-bold text-white mt-1">{stats.total_ai_predictions}</p>
            </div>
            <Brain className="text-green-500 w-10 h-10 opacity-70" />
          </div>
        </div>
      </div>
      
      {/* Overview Cards - Second Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 rounded-xl p-5 hover:border-green-700 transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Disease Scans</p>
              <p className="text-3xl font-bold text-white mt-1">{stats.total_disease_scans}</p>
            </div>
            <Scan className="text-green-500 w-10 h-10 opacity-70" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 rounded-xl p-5 hover:border-green-700 transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Active Users</p>
              <p className="text-3xl font-bold text-white mt-1">{stats.active_users}</p>
            </div>
            <Activity className="text-green-500 w-10 h-10 opacity-70" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 rounded-xl p-5 hover:border-green-700 transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Revenue</p>
              <p className="text-3xl font-bold text-white mt-1">${stats.revenue}</p>
            </div>
            <DollarSign className="text-green-500 w-10 h-10 opacity-70" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 rounded-xl p-5 hover:border-green-700 transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Countries Active</p>
              <p className="text-3xl font-bold text-white mt-1">{stats.active_countries}</p>
            </div>
            <Globe className="text-green-500 w-10 h-10 opacity-70" />
          </div>
        </div>
      </div>
      
      {/* Live Metrics */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Activity className="w-5 h-5 text-green-500" />
          Live Metrics
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#06170a] border border-green-900 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Today's Registrations</p>
                <p className="text-2xl font-bold text-white mt-1">{stats.today_registrations}</p>
              </div>
              <Calendar className="text-blue-500 w-8 h-8" />
            </div>
          </div>
          
          <div className="bg-[#06170a] border border-green-900 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">AI Requests Today</p>
                <p className="text-2xl font-bold text-white mt-1">{stats.ai_requests_today}</p>
              </div>
              <Brain className="text-purple-500 w-8 h-8" />
            </div>
          </div>
          
          <div className="bg-[#06170a] border border-green-900 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Weather Alerts</p>
                <p className="text-2xl font-bold text-white mt-1">{stats.weather_alerts}</p>
              </div>
              <Cloud className="text-yellow-500 w-8 h-8" />
            </div>
          </div>
          
          <div className="bg-[#06170a] border border-green-900 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Active Sessions</p>
                <p className="text-2xl font-bold text-white mt-1">{stats.active_sessions}</p>
              </div>
              <Wifi className="text-green-500 w-8 h-8" />
            </div>
          </div>
        </div>
      </div>
      
      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Farmer Growth Chart */}
        <div className="bg-[#06170a] border border-green-900 rounded-xl p-5">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-green-500" />
            Farmer Growth
          </h3>
          {farmerGrowth.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={farmerGrowth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a3a24" />
                <XAxis dataKey="month" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#06170a', border: '1px solid #1a3a24' }}
                  labelStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="farmers" stroke="#22c55e" fill="#22c55e" fillOpacity={0.3} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-300 flex items-center justify-center text-gray-400">No data available</div>
          )}
        </div>
        
        {/* Crop Distribution Pie Chart */}
        <div className="bg-[#06170a] border border-green-900 rounded-xl p-5">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Sprout className="w-4 h-4 text-green-500" />
            Crop Distribution
          </h3>
          {cropDistribution.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={cropDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {cropDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#06170a', border: '1px solid #1a3a24' }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-300 flex items-center justify-center text-gray-400">No data available</div>
          )}
        </div>
        
        {/* Revenue Analytics */}
        <div className="bg-[#06170a] border border-green-900 rounded-xl p-5">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-green-500" />
            Revenue Analytics
          </h3>
          {revenueAnalytics.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={revenueAnalytics}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a3a24" />
                <XAxis dataKey="month" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#06170a', border: '1px solid #1a3a24' }}
                  formatter={(value) => [`$${value}`, 'Revenue']}
                />
                <Bar dataKey="revenue" fill="#22c55e" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-300 flex items-center justify-center text-gray-400">No data available</div>
          )}
        </div>
        
        {/* Monthly AI Usage */}
        <div className="bg-[#06170a] border border-green-900 rounded-xl p-5">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Brain className="w-4 h-4 text-green-500" />
            Monthly AI Usage
          </h3>
          {monthlyAIUsage.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyAIUsage}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a3a24" />
                <XAxis dataKey="month" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#06170a', border: '1px solid #1a3a24' }}
                />
                <Line type="monotone" dataKey="predictions" stroke="#3b82f6" strokeWidth={2} />
                <Line type="monotone" dataKey="scans" stroke="#ec4899" strokeWidth={2} />
                <Legend />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-300 flex items-center justify-center text-gray-400">No data available</div>
          )}
        </div>
      </div>
      
      {/* Recent Activity */}
      <div className="bg-[#06170a] border border-green-900 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-green-900">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-green-500" />
            Recent Activity
          </h3>
        </div>
        <div className="divide-y divide-green-900 max-h-[600px] overflow-y-auto">
          {recentActivity.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              No recent activity to display
            </div>
          ) : (
            recentActivity.map((activity, index) => (
              <div key={index} className="p-4 hover:bg-green-900/20 transition">
                <div className="flex items-start gap-3">
                  <div className="text-2xl">{activity.icon}</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        activity.type === 'farmer' ? 'bg-blue-900/50 text-blue-300' :
                        activity.type === 'scan' ? 'bg-purple-900/50 text-purple-300' :
                        activity.type === 'prediction' ? 'bg-yellow-900/50 text-yellow-300' :
                        'bg-green-900/50 text-green-300'
                      }`}>
                        {activity.type === 'farmer' ? 'NEW FARMER' :
                         activity.type === 'scan' ? 'DISEASE SCAN' :
                         activity.type === 'prediction' ? 'YIELD PREDICTION' :
                         'SUBSCRIPTION'}
                      </span>
                      <span className="text-xs text-gray-500">{activity.time}</span>
                    </div>
                    <p className="text-white font-medium">{activity.message}</p>
                    <p className="text-sm text-gray-400 mt-1">{activity.details}</p>
                    
                    {/* Show additional farmer details if available */}
                    {activity.farmer && (
                      <div className="mt-2 flex gap-4 text-xs">
                        {activity.farmer.country && (
                          <span className="text-gray-500">🌍 {activity.farmer.country}</span>
                        )}
                        {activity.farmer.state && (
                          <span className="text-gray-500">📍 {activity.farmer.state}</span>
                        )}
                        {activity.farmer.district && (
                          <span className="text-gray-500">🏘️ {activity.farmer.district}</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
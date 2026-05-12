import { useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import { 
  Leaf, 
  Activity, 
  Droplets, 
  AlertTriangle, 
  Thermometer, 
  Wind,
  CloudRain,
  FlaskConical,
  Heart,
  Loader,
  TrendingUp,
  Calendar
} from 'lucide-react';

export default function PlantHealth() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cropData, setCropData] = useState({
    crop_name: 'Rice',
    growth_stage: 'Flowering',
    health_score: 78,
    nutrient_stress: 'Medium',
    moisture_stress: 'Low',
    pest_risk: 45,
    temperature: 28,
    humidity: 65,
    rainfall: 120,
    fertilizer_recommendation: 'Apply DAP @ 50kg/acre',
    spray_advice: 'Neem oil 2ml/L for pest control',
    recovery_plan: 'Maintain proper irrigation and monitor for pests'
  });
  const [historicalData, setHistoricalData] = useState([]);
  const [selectedTimeRange, setSelectedTimeRange] = useState('week');

  useEffect(() => {
    fetchPlantHealthData();
  }, [selectedTimeRange]);

  const fetchPlantHealthData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Try to fetch from API
      const response = await api.get('/user/plant-health', {
        params: { timeRange: selectedTimeRange }
      }).catch(() => null);
      
      if (response && response.data) {
        setCropData(response.data);
        setHistoricalData(response.data.historical_data || generateHistoricalData());
      } else {
        // Fallback mock data
        const mockData = getMockPlantHealthData();
        setCropData(mockData);
        setHistoricalData(generateHistoricalData());
      }
    } catch (err) {
      console.error('Error fetching plant health data:', err);
      setCropData(getMockPlantHealthData());
      setHistoricalData(generateHistoricalData());
    } finally {
      setLoading(false);
    }
  };

  const getMockPlantHealthData = () => {
    return {
      crop_name: user?.crop_preference || 'Rice',
      growth_stage: 'Flowering',
      health_score: Math.floor(Math.random() * (85 - 65 + 1) + 65),
      nutrient_stress: 'Medium',
      moisture_stress: 'Low',
      pest_risk: Math.floor(Math.random() * (60 - 30 + 1) + 30),
      temperature: 28,
      humidity: 65,
      rainfall: 120,
      fertilizer_recommendation: 'Apply DAP @ 50kg/acre and Urea @ 40kg/acre',
      spray_advice: 'Neem oil 2ml/L + Garlic extract spray every 7 days',
      recovery_plan: 'Maintain proper irrigation, remove infected leaves, apply fungicide if needed'
    };
  };

  const generateHistoricalData = () => {
    const data = [];
    const now = new Date();
    const days = selectedTimeRange === 'week' ? 7 : selectedTimeRange === 'month' ? 30 : 90;
    for (let i = days; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      data.push({
        date: date.toLocaleDateString(),
        health_score: Math.floor(Math.random() * (85 - 65 + 1) + 65),
        moisture: Math.floor(Math.random() * (80 - 40 + 1) + 40),
        nutrients: Math.floor(Math.random() * (70 - 50 + 1) + 50)
      });
    }
    return data;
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
    if (risk >= 70) return 'text-red-400 bg-red-900/30';
    if (risk >= 40) return 'text-yellow-400 bg-yellow-900/30';
    return 'text-green-400 bg-green-900/30';
  };

  const getStressColor = (stress) => {
    if (stress === 'High') return 'text-red-400';
    if (stress === 'Medium') return 'text-yellow-400';
    return 'text-green-400';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] bg-[#0b1a10]">
        <div className="text-center">
          <Loader className="w-12 h-12 text-green-500 animate-spin mx-auto mb-4" />
          <p className="text-green-300">Loading plant health data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-[#0b1a10] min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="flex justify-between items-center flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#0b1f10] border border-green-900 flex items-center justify-center">
              <Leaf className="w-6 h-6 text-green-500" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-white">Plant Health</h1>
              <p className="text-gray-400 text-sm">Monitor and analyze your crop's health in real-time</p>
            </div>
          </div>
          <select
            value={selectedTimeRange}
            onChange={(e) => setSelectedTimeRange(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#0b1f10] border border-green-800 text-white text-sm"
          >
            <option value="week">Last 7 Days</option>
            <option value="month">Last 30 Days</option>
            <option value="season">This Season</option>
          </select>
        </div>
      </div>

      {/* Health Score Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="rounded-2xl bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 p-5 text-center">
          <Heart className="w-8 h-8 text-green-500 mx-auto mb-2" />
          <div className={`text-3xl font-bold ${getHealthStatusColor(cropData.health_score)}`}>
            {cropData.health_score}%
          </div>
          <p className="text-gray-400 text-sm">Health Score</p>
          <div className="w-full bg-[#0b1a10] rounded-full h-2 mt-2">
            <div 
              className="bg-green-500 rounded-full h-2 transition-all duration-500" 
              style={{ width: `${cropData.health_score}%` }}
            ></div>
          </div>
          <p className={`text-xs mt-2 ${getHealthStatusColor(cropData.health_score)}`}>
            {getHealthStatusText(cropData.health_score)} Condition
          </p>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Crop Name</p>
              <p className="text-xl font-bold text-white">{cropData.crop_name}</p>
            </div>
            <Leaf className="w-8 h-8 text-green-500 opacity-70" />
          </div>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Growth Stage</p>
              <p className="text-xl font-bold text-white">{cropData.growth_stage}</p>
            </div>
            <TrendingUp className="w-8 h-8 text-green-500 opacity-70" />
          </div>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Pest Risk</p>
              <p className={`text-xl font-bold ${cropData.pest_risk >= 70 ? 'text-red-400' : cropData.pest_risk >= 40 ? 'text-yellow-400' : 'text-green-400'}`}>
                {cropData.pest_risk}%
              </p>
            </div>
            <AlertTriangle className="w-8 h-8 text-yellow-500 opacity-70" />
          </div>
          <div className="w-full bg-[#0b1a10] rounded-full h-2 mt-2">
            <div 
              className={`rounded-full h-2 ${cropData.pest_risk >= 70 ? 'bg-red-500' : cropData.pest_risk >= 40 ? 'bg-yellow-500' : 'bg-green-500'}`}
              style={{ width: `${cropData.pest_risk}%` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Health Indicators */}
        <div className="rounded-2xl bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-5 h-5 text-green-500" />
            <h2 className="text-xl font-semibold text-white">Health Indicators</h2>
          </div>
          
          <div className="space-y-4">
            <div className="bg-[#0b1f10] p-3 rounded-lg">
              <div className="flex justify-between items-center mb-2">
                <span className="text-green-300">Nutrient Stress</span>
                <span className={getStressColor(cropData.nutrient_stress)}>{cropData.nutrient_stress}</span>
              </div>
              <div className="w-full bg-[#0b1a10] rounded-full h-2">
                <div 
                  className={`rounded-full h-2 ${
                    cropData.nutrient_stress === 'High' ? 'bg-red-500' : 
                    cropData.nutrient_stress === 'Medium' ? 'bg-yellow-500' : 'bg-green-500'
                  }`}
                  style={{ width: cropData.nutrient_stress === 'High' ? '80%' : cropData.nutrient_stress === 'Medium' ? '50%' : '20%' }}
                ></div>
              </div>
            </div>
            
            <div className="bg-[#0b1f10] p-3 rounded-lg">
              <div className="flex justify-between items-center mb-2">
                <span className="text-green-300">Moisture Stress</span>
                <span className={getStressColor(cropData.moisture_stress)}>{cropData.moisture_stress}</span>
              </div>
              <div className="w-full bg-[#0b1a10] rounded-full h-2">
                <div 
                  className={`rounded-full h-2 ${
                    cropData.moisture_stress === 'High' ? 'bg-red-500' : 
                    cropData.moisture_stress === 'Medium' ? 'bg-yellow-500' : 'bg-green-500'
                  }`}
                  style={{ width: cropData.moisture_stress === 'High' ? '80%' : cropData.moisture_stress === 'Medium' ? '50%' : '20%' }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Environmental Data */}
        <div className="rounded-2xl bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 p-5">
          <div className="flex items-center gap-2 mb-4">
            <CloudRain className="w-5 h-5 text-green-500" />
            <h2 className="text-xl font-semibold text-white">Environmental Data</h2>
          </div>
          
          <div className="grid grid-cols-1 gap-3">
            <div className="bg-[#0b1f10] p-3 rounded-lg flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Thermometer className="w-4 h-4 text-red-400" />
                <span className="text-green-300">Temperature</span>
              </div>
              <span className="text-white font-semibold">{cropData.temperature}°C</span>
            </div>
            
            <div className="bg-[#0b1f10] p-3 rounded-lg flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Wind className="w-4 h-4 text-blue-400" />
                <span className="text-green-300">Humidity</span>
              </div>
              <span className="text-white font-semibold">{cropData.humidity}%</span>
            </div>
            
            <div className="bg-[#0b1f10] p-3 rounded-lg flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Droplets className="w-4 h-4 text-cyan-400" />
                <span className="text-green-300">Rainfall</span>
              </div>
              <span className="text-white font-semibold">{cropData.rainfall} mm</span>
            </div>
          </div>
        </div>
      </div>

      {/* Health Trends - Simple Table */}
      <div className="mt-6 rounded-2xl bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 p-5">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-green-500" />
          Health Trends ({selectedTimeRange === 'week' ? 'Last 7 Days' : selectedTimeRange === 'month' ? 'Last 30 Days' : 'This Season'})
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#0b1f10] rounded-lg">
              <tr>
                <th className="px-4 py-2 text-left text-green-300">Date</th>
                <th className="px-4 py-2 text-left text-green-300">Health Score</th>
                <th className="px-4 py-2 text-left text-green-300">Moisture</th>
                <th className="px-4 py-2 text-left text-green-300">Nutrients</th>
              </tr>
            </thead>
            <tbody>
              {historicalData.slice(-7).map((data, idx) => (
                <tr key={idx} className="border-t border-green-900">
                  <td className="px-4 py-2 text-white">{data.date}</td>
                  <td className="px-4 py-2">
                    <span className={getHealthStatusColor(data.health_score)}>{data.health_score}%</span>
                  </td>
                  <td className="px-4 py-2">{data.moisture}%</td>
                  <td className="px-4 py-2">{data.nutrients}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* AI Suggestions */}
      <div className="mt-6 rounded-2xl bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 p-5">
        <div className="flex items-center gap-2 mb-4">
          <FlaskConical className="w-5 h-5 text-green-500" />
          <h2 className="text-xl font-semibold text-white">AI Suggestions</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-r from-green-900/20 to-transparent p-4 rounded-lg border-l-4 border-green-500">
            <p className="text-green-300 text-sm mb-2">🌱 Fertilizer Recommendation</p>
            <p className="text-white text-sm">{cropData.fertilizer_recommendation}</p>
          </div>
          
          <div className="bg-gradient-to-r from-blue-900/20 to-transparent p-4 rounded-lg border-l-4 border-blue-500">
            <p className="text-green-300 text-sm mb-2">💦 Spray Advice</p>
            <p className="text-white text-sm">{cropData.spray_advice}</p>
          </div>
          
          <div className="bg-gradient-to-r from-yellow-900/20 to-transparent p-4 rounded-lg border-l-4 border-yellow-500">
            <p className="text-green-300 text-sm mb-2">📋 Recovery Plan</p>
            <p className="text-white text-sm">{cropData.recovery_plan}</p>
          </div>
        </div>
      </div>

      {/* Refresh Button */}
      <div className="mt-6 flex justify-end">
        <button
          onClick={fetchPlantHealthData}
          className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white transition"
        >
          Refresh Data
        </button>
      </div>
    </div>
  );
}
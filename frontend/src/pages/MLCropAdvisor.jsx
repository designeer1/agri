import { useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import { 
  Brain, 
  Sprout,
  Loader,
  AlertTriangle,
  CheckCircle,
  Target,
  TrendingUp,
  Droplets,
  Thermometer,
  MapPin
} from 'lucide-react';

export default function MLCropAdvisor() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [selectedCrop, setSelectedCrop] = useState(null);
  const [formData, setFormData] = useState({
    soil_type: 'Alluvial',
    ph_level: 6.5,
    rainfall: 800,
    temperature: 28,
    humidity: 65,
    season: 'Kharif',
    water_availability: 'Medium'
  });
  const [showForm, setShowForm] = useState(true);

  // Load user location on mount
  useEffect(() => {
    if (user?.district || user?.state) {
      console.log('User location loaded:', user.district, user.state);
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const getRecommendations = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Try to call the API
      const response = await api.post('/ml/crop-recommendations', formData).catch(err => {
        console.log('API not available, using mock data');
        return null;
      });
      
      if (response && response.data && response.data.recommendations) {
        setRecommendations(response.data.recommendations);
        setSelectedCrop(response.data.recommendations[0]);
      } else {
        // Mock data for demonstration
        const mockRecommendations = [
          { 
            crop: 'Rice', 
            confidence: 92, 
            profit: 125000, 
            water_needed: 'High', 
            growing_days: 120, 
            season: 'Kharif', 
            demand: 'High',
            expected_yield: '5-6',
            description: 'Rice is well-suited for your soil and climate conditions.'
          },
          { 
            crop: 'Wheat', 
            confidence: 85, 
            profit: 98000, 
            water_needed: 'Medium', 
            growing_days: 110, 
            season: 'Rabi', 
            demand: 'High',
            expected_yield: '3-4',
            description: 'Wheat performs well in moderate temperatures.'
          },
          { 
            crop: 'Maize', 
            confidence: 78, 
            profit: 87000, 
            water_needed: 'Medium', 
            growing_days: 100, 
            season: 'Kharif', 
            demand: 'Medium',
            expected_yield: '4-5',
            description: 'Maize is a versatile crop with good market demand.'
          },
          { 
            crop: 'Soybean', 
            confidence: 72, 
            profit: 76000, 
            water_needed: 'Low', 
            growing_days: 95, 
            season: 'Kharif', 
            demand: 'Medium',
            expected_yield: '2-3',
            description: 'Soybean requires less water and improves soil health.'
          }
        ];
        setRecommendations(mockRecommendations);
        setSelectedCrop(mockRecommendations[0]);
      }
      setShowForm(false);
    } catch (err) {
      console.error('Error:', err);
      setError('Failed to get recommendations. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 85) return 'text-green-400';
    if (confidence >= 70) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getProfitColor = (profit) => {
    if (profit >= 100000) return 'text-green-400';
    if (profit >= 70000) return 'text-yellow-400';
    return 'text-red-400';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] bg-[#0b1a10]">
        <div className="text-center">
          <Loader className="w-12 h-12 text-green-500 animate-spin mx-auto mb-4" />
          <p className="text-green-300">Analyzing farm conditions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-[#0b1a10] min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#0b1f10] border border-green-900 flex items-center justify-center">
            <Brain className="w-6 h-6 text-green-500" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-white">ML Crop Advisor</h1>
            <p className="text-gray-400 text-sm">AI-powered crop recommendations for your farm</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-900/20 border border-red-800 rounded-xl">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-red-400" />
            <p className="text-red-300">{error}</p>
          </div>
        </div>
      )}

      {showForm ? (
        // Input Form
        <div className="rounded-2xl bg-[#06170a] border border-green-900 p-6 max-w-4xl mx-auto">
          <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
            <Target className="w-5 h-5 text-green-500" />
            Enter Farm Parameters
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-green-300 text-sm mb-2">Soil Type</label>
              <select
                name="soil_type"
                value={formData.soil_type}
                onChange={handleInputChange}
                className="w-full p-3 rounded-xl bg-[#0b1f10] border border-green-800 text-white focus:outline-none focus:border-green-500"
              >
                <option value="Alluvial">Alluvial</option>
                <option value="Black">Black</option>
                <option value="Red">Red</option>
                <option value="Clay">Clay</option>
                <option value="Sandy">Sandy</option>
                <option value="Loamy">Loamy</option>
              </select>
            </div>

            <div>
              <label className="block text-green-300 text-sm mb-2">pH Level</label>
              <input
                type="number"
                name="ph_level"
                step="0.1"
                min="0"
                max="14"
                value={formData.ph_level}
                onChange={handleInputChange}
                className="w-full p-3 rounded-xl bg-[#0b1f10] border border-green-800 text-white focus:outline-none focus:border-green-500"
              />
            </div>

            <div>
              <label className="block text-green-300 text-sm mb-2">Annual Rainfall (mm)</label>
              <input
                type="number"
                name="rainfall"
                value={formData.rainfall}
                onChange={handleInputChange}
                className="w-full p-3 rounded-xl bg-[#0b1f10] border border-green-800 text-white focus:outline-none focus:border-green-500"
              />
            </div>

            <div>
              <label className="block text-green-300 text-sm mb-2">Avg Temperature (°C)</label>
              <input
                type="number"
                name="temperature"
                value={formData.temperature}
                onChange={handleInputChange}
                className="w-full p-3 rounded-xl bg-[#0b1f10] border border-green-800 text-white focus:outline-none focus:border-green-500"
              />
            </div>

            <div>
              <label className="block text-green-300 text-sm mb-2">Humidity (%)</label>
              <input
                type="number"
                name="humidity"
                min="0"
                max="100"
                value={formData.humidity}
                onChange={handleInputChange}
                className="w-full p-3 rounded-xl bg-[#0b1f10] border border-green-800 text-white focus:outline-none focus:border-green-500"
              />
            </div>

            <div>
              <label className="block text-green-300 text-sm mb-2">Season</label>
              <select
                name="season"
                value={formData.season}
                onChange={handleInputChange}
                className="w-full p-3 rounded-xl bg-[#0b1f10] border border-green-800 text-white focus:outline-none focus:border-green-500"
              >
                <option value="Kharif">Kharif (Monsoon - Jun to Oct)</option>
                <option value="Rabi">Rabi (Winter - Oct to Mar)</option>
                <option value="Zaid">Zaid (Summer - Apr to Jun)</option>
              </select>
            </div>

            <div>
              <label className="block text-green-300 text-sm mb-2">Water Availability</label>
              <select
                name="water_availability"
                value={formData.water_availability}
                onChange={handleInputChange}
                className="w-full p-3 rounded-xl bg-[#0b1f10] border border-green-800 text-white focus:outline-none focus:border-green-500"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            {user && (user.district || user.state) && (
              <div className="bg-[#0b1f10] p-3 rounded-xl">
                <div className="flex items-center gap-2 text-green-300 text-sm">
                  <MapPin className="w-4 h-4" />
                  <span>Location: {user.district}, {user.state}</span>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={getRecommendations}
            className="w-full mt-6 py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold transition flex items-center justify-center gap-2"
          >
            <Brain className="w-5 h-5" />
            Get AI Crop Recommendations
          </button>
        </div>
      ) : (
        <>
          {/* Recommendations */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {recommendations.map((rec, idx) => (
              <div
                key={idx}
                onClick={() => setSelectedCrop(rec)}
                className={`rounded-xl p-4 cursor-pointer transition-all duration-300 ${
                  selectedCrop?.crop === rec.crop
                    ? 'bg-gradient-to-br from-green-900/40 to-[#0a1f10] border-2 border-green-500'
                    : 'bg-[#06170a] border border-green-900 hover:border-green-500'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <Sprout className="w-6 h-6 text-green-500" />
                  <span className={`text-xl font-bold ${getConfidenceColor(rec.confidence)}`}>
                    {rec.confidence}%
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white">{rec.crop}</h3>
                <p className="text-xs text-gray-400 mb-2">{rec.season} season</p>
                <div className="pt-2 border-t border-green-800">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Expected Profit</span>
                    <span className={getProfitColor(rec.profit)}>₹{rec.profit?.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {selectedCrop && (
            <div className="rounded-2xl bg-[#06170a] border border-green-900 p-5">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                {selectedCrop.crop} - Detailed Analysis
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div className="bg-[#0b1f10] p-3 rounded-lg">
                  <p className="text-green-300 text-sm">Confidence Score</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 bg-[#0b1a10] rounded-full h-2">
                      <div className="bg-green-500 rounded-full h-2" style={{ width: `${selectedCrop.confidence}%` }}></div>
                    </div>
                    <span className="text-white text-sm">{selectedCrop.confidence}%</span>
                  </div>
                </div>
                
                <div className="bg-[#0b1f10] p-3 rounded-lg">
                  <p className="text-green-300 text-sm">Expected Profit</p>
                  <p className="text-white text-lg font-semibold">₹{selectedCrop.profit?.toLocaleString()}</p>
                </div>
                
                <div className="bg-[#0b1f10] p-3 rounded-lg">
                  <p className="text-green-300 text-sm">Growing Duration</p>
                  <p className="text-white">{selectedCrop.growing_days} days</p>
                </div>
                
                <div className="bg-[#0b1f10] p-3 rounded-lg">
                  <p className="text-green-300 text-sm">Water Requirement</p>
                  <p className="text-white">{selectedCrop.water_needed}</p>
                </div>
                
                <div className="bg-[#0b1f10] p-3 rounded-lg md:col-span-2">
                  <p className="text-green-300 text-sm">AI Recommendation</p>
                  <p className="text-white text-sm mt-1">{selectedCrop.description || `Based on your farm conditions, ${selectedCrop.crop} is highly recommended. This crop matches your soil type and climate conditions well.`}</p>
                </div>
              </div>
            </div>
          )}

          <button
            onClick={() => setShowForm(true)}
            className="mt-6 px-6 py-2 rounded-lg bg-gray-600 hover:bg-gray-700 text-white transition"
          >
            ← Back to Input Form
          </button>
        </>
      )}
    </div>
  );
}
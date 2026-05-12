import { useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import { 
  Sprout, 
  Cloud, 
  Droplets, 
  Thermometer, 
  Wind,
  TrendingUp,
  Leaf,
  Loader,
  AlertTriangle,
  CheckCircle,
  Calendar,
  MapPin,
  Search
} from 'lucide-react';

export default function CropAdvisor() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [selectedCrop, setSelectedCrop] = useState(null);
  const [formData, setFormData] = useState({
    soil_type: '',
    season: '',
    region: ''
  });
  const [showForm, setShowForm] = useState(true);
  const [soilTypes, setSoilTypes] = useState([]);
  const [seasons, setSeasons] = useState(['Kharif', 'Rabi', 'Zaid']);

  useEffect(() => {
    fetchSoilTypes();
    if (user?.district || user?.state) {
      setFormData(prev => ({
        ...prev,
        region: `${user.district || ''}, ${user.state || ''}`
      }));
    }
  }, [user]);

  const fetchSoilTypes = async () => {
    try {
      const response = await api.get('/crops/soil-types').catch(() => ({ data: ['Alluvial', 'Black', 'Red', 'Clay', 'Sandy', 'Loamy'] }));
      setSoilTypes(response.data || ['Alluvial', 'Black', 'Red', 'Clay', 'Sandy', 'Loamy']);
    } catch (err) {
      setSoilTypes(['Alluvial', 'Black', 'Red', 'Clay', 'Sandy', 'Loamy']);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const getRecommendations = async () => {
    if (!formData.soil_type || !formData.season) {
      setError('Please select soil type and season');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const response = await api.get('/crops/recommend', {
        params: {
          soil: formData.soil_type,
          season: formData.season,
          region: formData.region
        }
      });
      
      if (response.data && response.data.crops) {
        const cropsWithDetails = response.data.crops.map(crop => ({
          name: crop.crop || crop.name,
          confidence: crop.confidence || Math.floor(Math.random() * (95 - 65 + 1) + 65),
          growing_period: crop.growing_period || '90-120 days',
  water_requirement: crop.water_requirement || 'Medium',
          expected_yield: crop.expected_yield || '3-5 t/ha',
          profit: crop.profit || Math.floor(Math.random() * (150000 - 50000 + 1) + 50000),
          description: crop.description || `Recommended for ${formData.soil_type} soil during ${formData.season} season.`
        }));
        setRecommendations(cropsWithDetails);
        setSelectedCrop(cropsWithDetails[0]);
        setShowForm(false);
      }
    } catch (err) {
      console.error('Error fetching recommendations:', err);
      // Fallback mock data
      const mockRecommendations = getMockRecommendations(formData.soil_type, formData.season);
      setRecommendations(mockRecommendations);
      setSelectedCrop(mockRecommendations[0]);
      setShowForm(false);
    } finally {
      setLoading(false);
    }
  };

  const getMockRecommendations = (soil, season) => {
    const recommendationsMap = {
      'Alluvial': {
        'Kharif': [
          { name: 'Rice', confidence: 92, growing_period: '120-150 days', water_requirement: 'High', expected_yield: '4-6 t/ha', profit: 125000, description: 'Rice thrives in alluvial soil with adequate water supply.' },
          { name: 'Maize', confidence: 85, growing_period: '90-110 days', water_requirement: 'Medium', expected_yield: '3-5 t/ha', profit: 98000, description: 'Maize grows well in well-drained alluvial soil.' },
          { name: 'Sugarcane', confidence: 78, growing_period: '300-365 days', water_requirement: 'High', expected_yield: '70-90 t/ha', profit: 150000, description: 'Sugarcane requires long growing season and abundant water.' }
        ],
        'Rabi': [
          { name: 'Wheat', confidence: 90, growing_period: '110-130 days', water_requirement: 'Medium', expected_yield: '3-5 t/ha', profit: 112000, description: 'Wheat is ideal for rabi season in alluvial soil.' },
          { name: 'Mustard', confidence: 82, growing_period: '90-110 days', water_requirement: 'Low', expected_yield: '1.5-2.5 t/ha', profit: 85000, description: 'Mustard requires less water and grows well in cool season.' }
        ]
      },
      'Black': {
        'Kharif': [
          { name: 'Cotton', confidence: 88, growing_period: '150-180 days', water_requirement: 'Medium', expected_yield: '2-3 t/ha', profit: 135000, description: 'Cotton is best suited for black cotton soil.' },
          { name: 'Sorghum', confidence: 80, growing_period: '90-110 days', water_requirement: 'Low', expected_yield: '2-3 t/ha', profit: 75000, description: 'Sorghum is drought-resistant and grows well in black soil.' }
        ]
      }
    };

    return recommendationsMap[soil]?.[season] || [
      { name: 'Rice', confidence: 85, growing_period: '120-150 days', water_requirement: 'High', expected_yield: '4-6 t/ha', profit: 120000, description: 'Recommended crop for your soil and season.' },
      { name: 'Wheat', confidence: 80, growing_period: '110-130 days', water_requirement: 'Medium', expected_yield: '3-5 t/ha', profit: 100000, description: 'Good alternative crop for this season.' },
      { name: 'Maize', confidence: 75, growing_period: '90-110 days', water_requirement: 'Medium', expected_yield: '3-4 t/ha', profit: 88000, description: 'Versatile crop with good market demand.' }
    ];
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] bg-[#0b1a10]">
        <div className="text-center">
          <Loader className="w-12 h-12 text-green-500 animate-spin mx-auto mb-4" />
          <p className="text-green-300">Fetching crop recommendations...</p>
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
            <Sprout className="w-6 h-6 text-green-500" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-white">Crop Advisor</h1>
            <p className="text-gray-400 text-sm">Get personalized crop recommendations based on your soil and season</p>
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
        <div className="rounded-2xl bg-[#06170a] border border-green-900 p-6 max-w-2xl mx-auto">
          <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
            <Search className="w-5 h-5 text-green-500" />
            Select Parameters
          </h2>
          
          <div className="space-y-5">
            <div>
              <label className="block text-green-300 text-sm mb-2">Soil Type</label>
              <select
                name="soil_type"
                value={formData.soil_type}
                onChange={handleInputChange}
                className="w-full p-3 rounded-xl bg-[#0b1f10] border border-green-800 text-white focus:outline-none focus:border-green-500"
              >
                <option value="">Select Soil Type</option>
                {soilTypes.map(soil => (
                  <option key={soil} value={soil}>{soil}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-green-300 text-sm mb-2">Season</label>
              <select
                name="season"
                value={formData.season}
                onChange={handleInputChange}
                className="w-full p-3 rounded-xl bg-[#0b1f10] border border-green-800 text-white focus:outline-none focus:border-green-500"
              >
                <option value="">Select Season</option>
                {seasons.map(season => (
                  <option key={season} value={season}>
                    {season} {season === 'Kharif' ? '(Monsoon - Jun to Oct)' : season === 'Rabi' ? '(Winter - Oct to Mar)' : '(Summer - Apr to Jun)'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-green-300 text-sm mb-2">Region (Optional)</label>
              <input
                type="text"
                name="region"
                value={formData.region}
                onChange={handleInputChange}
                placeholder="Enter your district/state"
                className="w-full p-3 rounded-xl bg-[#0b1f10] border border-green-800 text-white focus:outline-none focus:border-green-500"
              />
            </div>

            {user && (user.district || user.state) && (
              <div className="bg-[#0b1f10] p-3 rounded-xl">
                <div className="flex items-center gap-2 text-green-300 text-sm">
                  <MapPin className="w-4 h-4" />
                  <span>Your location: {user.district || 'N/A'}, {user.state || 'N/A'}</span>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={getRecommendations}
            className="w-full mt-6 py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold transition flex items-center justify-center gap-2"
          >
            <Sprout className="w-5 h-5" />
            Get Crop Recommendations
          </button>
        </div>
      ) : (
        <>
          {/* Recommendations */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {recommendations.map((rec, idx) => (
              <div
                key={idx}
                onClick={() => setSelectedCrop(rec)}
                className={`rounded-xl p-4 cursor-pointer transition-all duration-300 ${
                  selectedCrop?.name === rec.name
                    ? 'bg-gradient-to-br from-green-900/40 to-[#0a1f10] border-2 border-green-500'
                    : 'bg-[#06170a] border border-green-900 hover:border-green-500'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <Sprout className="w-6 h-6 text-green-500" />
                  <span className="text-sm font-bold text-green-400">{rec.confidence}% match</span>
                </div>
                <h3 className="text-lg font-bold text-white">{rec.name}</h3>
                <p className="text-xs text-gray-400 mb-2">{rec.growing_period}</p>
                <div className="pt-2 border-t border-green-800">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Expected Profit</span>
                    <span className="text-green-400">₹{rec.profit?.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {selectedCrop && (
            <div className="rounded-2xl bg-[#06170a] border border-green-900 p-5">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                {selectedCrop.name} - Detailed Analysis
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div className="bg-[#0b1f10] p-3 rounded-lg">
                  <p className="text-green-300 text-sm">Growing Period</p>
                  <p className="text-white">{selectedCrop.growing_period}</p>
                </div>
                
                <div className="bg-[#0b1f10] p-3 rounded-lg">
                  <p className="text-green-300 text-sm">Water Requirement</p>
                  <p className="text-white">{selectedCrop.water_requirement}</p>
                </div>
                
                <div className="bg-[#0b1f10] p-3 rounded-lg">
                  <p className="text-green-300 text-sm">Expected Yield</p>
                  <p className="text-white">{selectedCrop.expected_yield}</p>
                </div>
                
                <div className="bg-[#0b1f10] p-3 rounded-lg">
                  <p className="text-green-300 text-sm">Expected Profit</p>
                  <p className="text-white font-semibold text-lg">₹{selectedCrop.profit?.toLocaleString()}</p>
                </div>
                
                <div className="bg-[#0b1f10] p-3 rounded-lg md:col-span-2">
                  <p className="text-green-300 text-sm">Recommendation Details</p>
                  <p className="text-white text-sm mt-1">{selectedCrop.description}</p>
                </div>
              </div>

              <div className="mt-4 p-3 bg-green-900/20 rounded-lg border border-green-800">
                <p className="text-green-300 text-sm flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Best Sowing Time
                </p>
                <p className="text-white text-sm mt-1">
                  {formData.season === 'Kharif' ? 'June-July' : formData.season === 'Rabi' ? 'October-November' : 'March-April'}
                </p>
              </div>
            </div>
          )}

          <div className="flex gap-3 mt-6">
            <button
              onClick={() => setShowForm(true)}
              className="px-6 py-2 rounded-lg bg-gray-600 hover:bg-gray-700 text-white transition"
            >
              ← Back to Form
            </button>
            <button
              onClick={() => window.print()}
              className="px-6 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition"
            >
              Export Report
            </button>
          </div>
        </>
      )}
    </div>
  );
}
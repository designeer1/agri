import { useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../contexts/AuthContext';
import { 
  MapPin, Sprout, Droplets, Tractor, Leaf,
  Home, Edit, Save, X, Loader, AlertTriangle, CheckCircle
} from 'lucide-react';

export default function MyFarm() {
  const { user } = useAuth();
  const [farmData, setFarmData] = useState({
    farm_info: {},
    location: {},
    crop_details: [],
    resources: {}
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(false);

  // Initialize editForm with safe defaults (never undefined)
  const [editForm, setEditForm] = useState({
    farm_name: user?.full_name ? `${user.full_name}'s Farm` : 'My Farm',
    land_area: 0,
    soil_type: 'Not Specified',
    irrigation_type: 'Not Specified',
    village: '',
    district: user?.district || 'Not Specified',
    state: user?.state || 'Not Specified',
    country: user?.country || 'India'
  });

  useEffect(() => {
    if (user) {
      fetchFarmData();
    } else {
      // No user – stop loading and show error
      setLoading(false);
      setError('Please log in to view your farm.');
    }
  }, [user]);

  // When entering edit mode, populate editForm with current farmData (safe)
  useEffect(() => {
    if (editing && farmData.farm_info && Object.keys(farmData.farm_info).length > 0) {
      setEditForm({
        farm_name: farmData.farm_info.farm_name ?? editForm.farm_name,
        land_area: farmData.farm_info.land_area ?? editForm.land_area,
        soil_type: farmData.farm_info.soil_type ?? editForm.soil_type,
        irrigation_type: farmData.farm_info.irrigation_type ?? editForm.irrigation_type,
        village: farmData.location.village ?? editForm.village,
        district: farmData.location.district ?? editForm.district,
        state: farmData.location.state ?? editForm.state,
        country: farmData.location.country ?? editForm.country
      });
    }
  }, [editing, farmData]);

  const fetchFarmData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [farmInfoRes, locationRes, cropsRes, resourcesRes] = await Promise.all([
        api.get('/user/farm/information').catch(err => {
          console.warn('farm/information failed', err);
          return { data: {} };
        }),
        api.get('/user/farm/location').catch(err => {
          console.warn('farm/location failed', err);
          return { data: {} };
        }),
        api.get('/user/farm/crops').catch(err => {
          console.warn('farm/crops failed', err);
          return { data: [] };
        }),
        api.get('/user/farm/resources').catch(err => {
          console.warn('farm/resources failed', err);
          return { data: {} };
        })
      ]);
      
      setFarmData({
        farm_info: {
          farm_name: farmInfoRes.data?.farm_name || `${user?.full_name || 'User'}'s Farm`,
          farm_id: farmInfoRes.data?.farm_id || `YAI-${user?.id || 'FARM'}-${Date.now()}`,
          land_area: farmInfoRes.data?.land_area ?? 0,
          soil_type: farmInfoRes.data?.soil_type || 'Not Specified',
          irrigation_type: farmInfoRes.data?.irrigation_type || 'Not Specified',
          owner_name: user?.full_name,
          owner_phone: user?.phone,
          owner_email: user?.email || 'Not provided',
          registration_date: user?.date_joined
        },
        location: {
          village: locationRes.data?.village || '',
          district: locationRes.data?.district || user?.district || 'Not Specified',
          state: locationRes.data?.state || user?.state || 'Not Specified',
          country: locationRes.data?.country || user?.country || 'India',
          gps_coordinates: locationRes.data?.gps_coordinates || 'Not available'
        },
        crop_details: cropsRes.data || [],
        resources: resourcesRes.data || {
          water_source: 'Not Specified',
          fertilizer_usage: 'Not Specified',
          equipment_used: 'Not Specified'
        }
      });
    } catch (err) {
      console.error('Error fetching farm data:', err);
      setError('Failed to load farm data. Please refresh the page.');
      // Fallback – keep existing farmData structure but with safe defaults
      setFarmData({
        farm_info: {
          farm_name: `${user?.full_name || 'User'}'s Farm`,
          farm_id: `YAI-${user?.id || 'FARM'}-${Date.now()}`,
          land_area: 0,
          soil_type: 'Not Specified',
          irrigation_type: 'Not Specified',
          owner_name: user?.full_name,
          owner_phone: user?.phone,
          owner_email: user?.email || 'Not provided',
          registration_date: user?.date_joined
        },
        location: {
          village: '',
          district: user?.district || 'Not Specified',
          state: user?.state || 'Not Specified',
          country: user?.country || 'India',
          gps_coordinates: 'Not available'
        },
        crop_details: [],
        resources: {
          water_source: 'Not Specified',
          fertilizer_usage: 'Not Specified',
          equipment_used: 'Not Specified'
        }
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      
      const payload = {
        farm_name: editForm.farm_name,
        land_area: editForm.land_area,
        soil_type: editForm.soil_type,
        irrigation_type: editForm.irrigation_type,
        village: editForm.village,
        district: editForm.district,
        state: editForm.state,
        country: editForm.country
      };
      
      await api.put('/user/farm/update', payload);
      await fetchFarmData();  // refresh
      setEditing(false);
      alert('Farm information updated successfully!');
    } catch (err) {
      console.error('Error updating farm data:', err);
      const errorMsg = err.response?.data?.message || err.message || 'Failed to update.';
      setError(errorMsg);
      alert(errorMsg);
    } finally {
      setSaving(false);
    }
  };

  const getStatusBadge = (value) => {
    if (!value || value === 'Not Specified' || value === 0) {
      return <span className="text-yellow-400">⚠️ Not Specified</span>;
    }
    return <span className="text-green-400">✓ {value}</span>;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#0b1a10]">
        <div className="text-center">
          <Loader className="w-12 h-12 text-green-500 animate-spin mx-auto mb-4" />
          <p className="text-green-300">Loading Farm Data...</p>
        </div>
      </div>
    );
  }

  // Safe access using optional chaining and fallbacks
  const farmInfo = farmData?.farm_info || {};
  const location = farmData?.location || {};
  const resources = farmData?.resources || {};
  const cropDetails = farmData?.crop_details || [];

  return (
    <div className="p-6 bg-[#0b1a10] min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white">My Farm</h1>
          <p className="text-gray-400 mt-1">Manage and monitor your farm details</p>
        </div>
        {!editing ? (
          <button
            onClick={() => setEditing(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white transition"
          >
            <Edit className="w-4 h-4" />
            Edit Farm Details
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white transition disabled:opacity-50"
            >
              {saving ? <Loader className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
            <button
              onClick={() => setEditing(false)}
              disabled={saving}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-600 hover:bg-gray-700 text-white transition"
            >
              <X className="w-4 h-4" />
              Cancel
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-900/30 border border-red-700 rounded-lg text-red-300 text-sm">
          <AlertTriangle className="w-4 h-4 inline mr-2" />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Farm Information */}
        <div className="rounded-2xl bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900">
          <div className="p-5 border-b border-green-900">
            <div className="flex items-center gap-2">
              <Home className="w-5 h-5 text-green-500" />
              <h2 className="text-xl font-semibold text-white">Farm Information</h2>
            </div>
          </div>
          <div className="p-5 space-y-3">
            {editing ? (
              <>
                <div>
                  <label className="text-green-300 text-sm block mb-1">Farm Name</label>
                  <input
                    type="text"
                    value={editForm.farm_name}
                    onChange={(e) => setEditForm({...editForm, farm_name: e.target.value})}
                    className="w-full p-2 rounded-lg bg-[#0b1f10] border border-green-800 text-white"
                  />
                </div>
                <div>
                  <label className="text-green-300 text-sm block mb-1">Land Area (acres)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={editForm.land_area}
                    onChange={(e) => setEditForm({...editForm, land_area: parseFloat(e.target.value) || 0})}
                    className="w-full p-2 rounded-lg bg-[#0b1f10] border border-green-800 text-white"
                  />
                </div>
                <div>
                  <label className="text-green-300 text-sm block mb-1">Soil Type</label>
                  <select
                    value={editForm.soil_type}
                    onChange={(e) => setEditForm({...editForm, soil_type: e.target.value})}
                    className="w-full p-2 rounded-lg bg-[#0b1f10] border border-green-800 text-white"
                  >
                    <option value="Not Specified">Select Soil Type</option>
                    <option value="Alluvial">Alluvial</option>
                    <option value="Black">Black</option>
                    <option value="Red">Red</option>
                    <option value="Clay">Clay</option>
                    <option value="Sandy">Sandy</option>
                    <option value="Loamy">Loamy</option>
                  </select>
                </div>
                <div>
                  <label className="text-green-300 text-sm block mb-1">Irrigation Type</label>
                  <select
                    value={editForm.irrigation_type}
                    onChange={(e) => setEditForm({...editForm, irrigation_type: e.target.value})}
                    className="w-full p-2 rounded-lg bg-[#0b1f10] border border-green-800 text-white"
                  >
                    <option value="Not Specified">Select Irrigation Type</option>
                    <option value="Drip Irrigation">Drip</option>
                    <option value="Sprinkler">Sprinkler</option>
                    <option value="Flood">Flood</option>
                    <option value="Furrow">Furrow</option>
                  </select>
                </div>
              </>
            ) : (
              <>
                <div className="bg-[#0b1f10] p-3 rounded-lg flex justify-between">
                  <span className="text-green-300">Farm Name</span>
                  <span className="text-white font-semibold">{farmInfo.farm_name || '—'}</span>
                </div>
                <div className="bg-[#0b1f10] p-3 rounded-lg flex justify-between">
                  <span className="text-green-300">Farm ID</span>
                  <span className="text-white font-mono text-sm">{farmInfo.farm_id || '—'}</span>
                </div>
                <div className="bg-[#0b1f10] p-3 rounded-lg flex justify-between">
                  <span className="text-green-300">Owner Name</span>
                  <span className="text-white">{farmInfo.owner_name || '—'}</span>
                </div>
                <div className="bg-[#0b1f10] p-3 rounded-lg flex justify-between">
                  <span className="text-green-300">Phone Number</span>
                  <span className="text-white">{farmInfo.owner_phone || '—'}</span>
                </div>
                <div className="bg-[#0b1f10] p-3 rounded-lg flex justify-between">
                  <span className="text-green-300">Email</span>
                  <span className="text-white">{farmInfo.owner_email || '—'}</span>
                </div>
                <div className="bg-[#0b1f10] p-3 rounded-lg flex justify-between">
                  <span className="text-green-300">Land Area</span>
                  {farmInfo.land_area > 0 ? (
                    <span className="text-white font-semibold">{farmInfo.land_area} acres</span>
                  ) : (
                    getStatusBadge(farmInfo.land_area)
                  )}
                </div>
                <div className="bg-[#0b1f10] p-3 rounded-lg flex justify-between">
                  <span className="text-green-300">Soil Type</span>
                  {getStatusBadge(farmInfo.soil_type)}
                </div>
                <div className="bg-[#0b1f10] p-3 rounded-lg flex justify-between">
                  <span className="text-green-300">Irrigation Type</span>
                  {getStatusBadge(farmInfo.irrigation_type)}
                </div>
                <div className="bg-[#0b1f10] p-3 rounded-lg flex justify-between">
                  <span className="text-green-300">Registration Date</span>
                  <span className="text-white">{farmInfo.registration_date ? new Date(farmInfo.registration_date).toLocaleDateString() : 'N/A'}</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Location */}
        <div className="rounded-2xl bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900">
          <div className="p-5 border-b border-green-900">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-green-500" />
              <h2 className="text-xl font-semibold text-white">Location</h2>
            </div>
          </div>
          <div className="p-5 space-y-3">
            {editing ? (
              <>
                <div>
                  <label className="text-green-300 text-sm block mb-1">Village</label>
                  <input
                    type="text"
                    value={editForm.village}
                    onChange={(e) => setEditForm({...editForm, village: e.target.value})}
                    className="w-full p-2 rounded-lg bg-[#0b1f10] border border-green-800 text-white"
                  />
                </div>
                <div>
                  <label className="text-green-300 text-sm block mb-1">District</label>
                  <input
                    type="text"
                    value={editForm.district}
                    onChange={(e) => setEditForm({...editForm, district: e.target.value})}
                    className="w-full p-2 rounded-lg bg-[#0b1f10] border border-green-800 text-white"
                  />
                </div>
                <div>
                  <label className="text-green-300 text-sm block mb-1">State</label>
                  <input
                    type="text"
                    value={editForm.state}
                    onChange={(e) => setEditForm({...editForm, state: e.target.value})}
                    className="w-full p-2 rounded-lg bg-[#0b1f10] border border-green-800 text-white"
                  />
                </div>
                <div>
                  <label className="text-green-300 text-sm block mb-1">Country</label>
                  <input
                    type="text"
                    value={editForm.country}
                    onChange={(e) => setEditForm({...editForm, country: e.target.value})}
                    className="w-full p-2 rounded-lg bg-[#0b1f10] border border-green-800 text-white"
                  />
                </div>
              </>
            ) : (
              <>
                <div className="bg-[#0b1f10] p-3 rounded-lg flex justify-between">
                  <span className="text-green-300">Village</span>
                  {location.village ? (
                    <span className="text-white">{location.village}</span>
                  ) : (
                    getStatusBadge(location.village || 'Not Specified')
                  )}
                </div>
                <div className="bg-[#0b1f10] p-3 rounded-lg flex justify-between">
                  <span className="text-green-300">District</span>
                  {getStatusBadge(location.district)}
                </div>
                <div className="bg-[#0b1f10] p-3 rounded-lg flex justify-between">
                  <span className="text-green-300">State</span>
                  {getStatusBadge(location.state)}
                </div>
                <div className="bg-[#0b1f10] p-3 rounded-lg flex justify-between">
                  <span className="text-green-300">Country</span>
                  <span className="text-white">{location.country || 'India'}</span>
                </div>
                <div className="bg-[#0b1f10] p-3 rounded-lg flex justify-between">
                  <span className="text-green-300">GPS Coordinates</span>
                  <span className="text-white font-mono text-sm">{location.gps_coordinates || 'Not available'}</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Crop Details */}
        <div className="rounded-2xl bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 lg:col-span-2">
          <div className="p-5 border-b border-green-900">
            <div className="flex items-center gap-2">
              <Sprout className="w-5 h-5 text-green-500" />
              <h2 className="text-xl font-semibold text-white">Crop Details</h2>
            </div>
          </div>
          <div className="p-5">
            {cropDetails.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <Sprout className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No crops added yet</p>
                <p className="text-sm mt-1">Click on AI Tools to get crop recommendations</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-[#0b1f10] rounded-lg">
                    <tr>
                      <th className="px-4 py-3 text-left text-green-300">Crop Name</th>
                      <th className="px-4 py-3 text-left text-green-300">Variety</th>
                      <th className="px-4 py-3 text-left text-green-300">Sowing Date</th>
                      <th className="px-4 py-3 text-left text-green-300">Harvest Date</th>
                      <th className="px-4 py-3 text-left text-green-300">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cropDetails.map((crop, idx) => (
                      <tr key={idx} className="border-t border-green-900">
                        <td className="px-4 py-3 text-white">{crop.name || '—'}</td>
                        <td className="px-4 py-3 text-gray-300">{crop.variety || '—'}</td>
                        <td className="px-4 py-3 text-gray-300">{crop.sowing_date ? new Date(crop.sowing_date).toLocaleDateString() : 'N/A'}</td>
                        <td className="px-4 py-3 text-gray-300">{crop.harvest_date ? new Date(crop.harvest_date).toLocaleDateString() : 'N/A'}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            crop.status === 'Growing' ? 'text-green-400 bg-green-900/30' :
                            crop.status === 'Harvested' ? 'text-blue-400 bg-blue-900/30' :
                            'text-yellow-400 bg-yellow-900/30'
                          }`}>
                            {crop.status || 'Planned'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Resources */}
        <div className="rounded-2xl bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 lg:col-span-2">
          <div className="p-5 border-b border-green-900">
            <div className="flex items-center gap-2">
              <Tractor className="w-5 h-5 text-green-500" />
              <h2 className="text-xl font-semibold text-white">Resources</h2>
            </div>
          </div>
          <div className="p-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-[#0b1f10] p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Droplets className="w-5 h-5 text-blue-400" />
                  <p className="text-green-300 font-semibold">Water Source</p>
                </div>
                {getStatusBadge(resources.water_source)}
              </div>
              <div className="bg-[#0b1f10] p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Leaf className="w-5 h-5 text-purple-400" />
                  <p className="text-green-300 font-semibold">Fertilizer Usage</p>
                </div>
                {getStatusBadge(resources.fertilizer_usage)}
              </div>
              <div className="bg-[#0b1f10] p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Tractor className="w-5 h-5 text-yellow-400" />
                  <p className="text-green-300 font-semibold">Equipment Used</p>
                </div>
                {getStatusBadge(resources.equipment_used)}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 p-4 bg-blue-900/20 border border-blue-800 rounded-lg">
        <div className="flex items-start gap-3">
          <CheckCircle className="w-5 h-5 text-blue-400 mt-0.5" />
          <div>
            <p className="text-blue-300 text-sm font-semibold">Farm Information Note</p>
            <p className="text-blue-200 text-xs mt-1">
              Your farm information is linked to your registered account. Update your location and farm details to get personalized crop recommendations and weather alerts.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 text-right text-xs text-gray-500">
        Last updated: {new Date().toLocaleString()}
      </div>
    </div>
  );
}
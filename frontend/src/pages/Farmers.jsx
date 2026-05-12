import { useEffect, useState } from 'react';
import api from '../api/client';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Farmers() {
  const [farmers, setFarmers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    village: '',
    state: '',
    country: 'India',
    soil: '',
    land_acres: 1,
    phone: '',
  });

  useEffect(() => {
    fetchFarmers();
  }, []);

  const fetchFarmers = async () => {
    try {
      const res = await api.get('/farmers');
      let farmersData = res.data;
      if (!Array.isArray(farmersData)) {
        if (farmersData.results) farmersData = farmersData.results;
        else if (farmersData.data) farmersData = farmersData.data;
        else farmersData = [];
      }
      setFarmers(farmersData);
    } catch (error) {
      toast.error('Failed to load farmers');
      setFarmers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/farmers', formData);
      toast.success('Farmer added');
      setShowModal(false);
      setFormData({ name: '', village: '', state: '', country: 'India', soil: '', land_acres: 1, phone: '' });
      fetchFarmers();
    } catch (error) {
      toast.error('Failed to save farmer');
    }
  };

  // Live search filter
  const filteredFarmers = farmers.filter((farmer) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      farmer.name?.toLowerCase().includes(searchLower) ||
      farmer.village?.toLowerCase().includes(searchLower) ||
      farmer.state?.toLowerCase().includes(searchLower) ||
      farmer.phone?.toLowerCase().includes(searchLower)
    );
  });

  if (loading) return <div className="text-center py-10 text-green-300">Loading farmers...</div>;

  return (
    <div className="space-y-4">
      {/* Header with search and add button */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-white">Farmers Directory</h1>
          <p className="text-green-300 text-sm mt-0.5">Manage all registered farmers</p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <input
              type="text"
              placeholder="Search farmers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 rounded-xl bg-[#0b1f10] border border-green-800 text-white placeholder-zinc-500 focus:outline-none focus:border-green-600 text-sm"
            />
          </div>

        </div>
      </div>

      {/* Farmers Table */}
      <div className="rounded-2xl bg-[#06170a] border border-green-950 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#0b1f10] border-b border-green-900">
              <tr>
                <th className="px-4 py-3 text-left text-green-300 font-medium">Name</th>
                <th className="px-4 py-3 text-left text-green-300 font-medium">Village</th>
                <th className="px-4 py-3 text-left text-green-300 font-medium">State</th>
                <th className="px-4 py-3 text-left text-green-300 font-medium">Country</th>
                <th className="px-4 py-3 text-left text-green-300 font-medium">Soil</th>
                <th className="px-4 py-3 text-left text-green-300 font-medium">Land (acres)</th>
                <th className="px-4 py-3 text-left text-green-300 font-medium">Phone</th>
              </tr>
            </thead>
            <tbody>
              {filteredFarmers.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-4 py-8 text-center text-zinc-500">
                    {searchTerm ? 'No farmers match your search.' : 'No farmers found. Click "Add Farmer" to create one.'}
                  </td>
                </tr>
              ) : (
                filteredFarmers.map((farmer) => (
                  <tr key={farmer.id} className="border-t border-green-900 hover:bg-green-900/20 transition">
                    <td className="px-4 py-3 text-white font-medium">{farmer.name}</td>
                    <td className="px-4 py-3 text-zinc-300">{farmer.village || '—'}</td>
                    <td className="px-4 py-3 text-zinc-300">{farmer.state || '—'}</td>
                    <td className="px-4 py-3 text-zinc-300">{farmer.country || 'India'}</td>
                    <td className="px-4 py-3 text-zinc-300">{farmer.soil || '—'}</td>
                    <td className="px-4 py-3 text-zinc-300">{farmer.land_acres}</td>
                    <td className="px-4 py-3 text-zinc-300">{farmer.phone || '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
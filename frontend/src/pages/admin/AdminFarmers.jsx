import { useEffect, useState } from 'react';
import api from '../../api/client';
import { Search } from 'lucide-react';

export default function AdminFarmers() {
  const [farmers, setFarmers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    fetchFarmers();
  }, []);
  
  const fetchFarmers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/users');
      // Filter only users with role 'user' (farmers)
      setFarmers(res.data.filter(u => u.role === 'user'));
    } catch (error) {
      console.error('Error fetching farmers:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const filtered = farmers.filter(f => 
    f.full_name?.toLowerCase().includes(search.toLowerCase()) || 
    f.phone?.includes(search) ||
    f.country?.toLowerCase().includes(search.toLowerCase()) ||
    f.state?.toLowerCase().includes(search.toLowerCase()) ||
    f.district?.toLowerCase().includes(search.toLowerCase())
  );
  
  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="text-white text-xl">Loading farmers...</div>
      </div>
    );
  }
  
  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Farmers</h1>
          <p className="text-gray-400 text-sm mt-1">Total Farmers: {filtered.length}</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-green-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search by name, phone, country, state, district..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2 rounded-xl bg-[#0b1f10] border border-green-800 text-white placeholder-green-300 focus:outline-none focus:border-green-600 w-96"
          />
        </div>
      </div>
      
      <div className="rounded-2xl bg-[#06170a] border border-green-950 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#0b1f10] border-b border-green-900">
              <tr>
                <th className="px-4 py-3 text-left text-green-300 font-medium">S.No</th>
                <th className="px-4 py-3 text-left text-green-300 font-medium">Name</th>
                <th className="px-4 py-3 text-left text-green-300 font-medium">Phone</th>
                <th className="px-4 py-3 text-left text-green-300 font-medium">Country</th>
                <th className="px-4 py-3 text-left text-green-300 font-medium">State</th>
                <th className="px-4 py-3 text-left text-green-300 font-medium">District</th>
                <th className="px-4 py-3 text-left text-green-300 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-4 py-8 text-center text-gray-400">
                    No farmers found
                  </td>
                </tr>
              ) : (
                filtered.map((f, index) => (
                  <tr key={f.id} className="border-t border-green-900 hover:bg-green-900/20 transition">
                    <td className="px-4 py-3 text-white font-medium">{index + 1}</td>
                    <td className="px-4 py-3 text-white font-medium">{f.full_name || '—'}</td>
                    <td className="px-4 py-3 text-green-300">{f.phone}</td>
                    <td className="px-4 py-3">
                      <span className="text-yellow-300">{f.country || '—'}</span>
                    </td>
                    <td className="px-4 py-3 text-blue-300">{f.state || '—'}</td>
                    <td className="px-4 py-3 text-gray-300">{f.district || '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        f.is_active 
                          ? 'bg-green-900/50 text-green-300' 
                          : 'bg-red-900/50 text-red-300'
                      }`}>
                        {f.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Export Button */}
      <div className="mt-6 flex justify-end">
        <button 
          onClick={() => {
            // Export to CSV
            const headers = ['S.No', 'Name', 'Phone', 'Country', 'State', 'District', 'Status'];
            const csvData = filtered.map((f, index) => [
              index + 1,
              f.full_name || '',
              f.phone,
              f.country || '',
              f.state || '',
              f.district || '',
              f.is_active ? 'Active' : 'Inactive'
            ]);
            const csvContent = [headers, ...csvData].map(row => row.join(',')).join('\n');
            const blob = new Blob([csvContent], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `farmers_${new Date().toISOString().split('T')[0]}.csv`;
            a.click();
            URL.revokeObjectURL(url);
          }}
          className="px-4 py-2 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold transition"
        >
          Export to CSV
        </button>
      </div>
    </div>
  );
}
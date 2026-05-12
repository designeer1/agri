import { useState } from 'react';
import api from '../../api/client';
import { Download } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminReports() {
  const [filters, setFilters] = useState({ type: 'farmers', format: 'csv', dateRange: '30', crop: '', state: '' });
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/reports/export', { params: filters, responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `report_${filters.type}.${filters.format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Report downloaded');
    } catch (err) {
      toast.error('Export failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Reports</h1>
      <div className="rounded-2xl bg-[#06170a] border border-green-950 p-4">
        <h2 className="text-xl font-semibold text-white mb-4">Export Options</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <select className="bg-[#0b1f10] border border-green-800 rounded-xl p-2 text-white" value={filters.type} onChange={e => setFilters({...filters, type: e.target.value})}>
            <option value="farmers">Farmer Reports</option><option value="ai">AI Usage Reports</option><option value="disease">Disease Reports</option><option value="yield">Yield Reports</option><option value="revenue">Revenue Reports</option>
          </select>
          <select className="bg-[#0b1f10] border border-green-800 rounded-xl p-2 text-white" value={filters.format} onChange={e => setFilters({...filters, format: e.target.value})}>
            <option value="csv">CSV</option><option value="pdf">PDF</option><option value="excel">Excel</option>
          </select>
          <input type="text" placeholder="Date Range (days)" className="bg-[#0b1f10] border border-green-800 rounded-xl p-2 text-white" value={filters.dateRange} onChange={e => setFilters({...filters, dateRange: e.target.value})} />
          <input type="text" placeholder="State" className="bg-[#0b1f10] border border-green-800 rounded-xl p-2 text-white" value={filters.state} onChange={e => setFilters({...filters, state: e.target.value})} />
          <input type="text" placeholder="Crop" className="bg-[#0b1f10] border border-green-800 rounded-xl p-2 text-white" value={filters.crop} onChange={e => setFilters({...filters, crop: e.target.value})} />
          <button onClick={handleExport} disabled={loading} className="bg-green-600 hover:bg-green-700 text-white py-2 rounded-xl flex items-center justify-center gap-2">
            <Download size={16} /> {loading ? 'Generating...' : 'Export Report'}
          </button>
        </div>
      </div>
    </div>
  );
}
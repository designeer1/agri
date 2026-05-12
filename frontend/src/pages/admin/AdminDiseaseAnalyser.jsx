import { useEffect, useState } from 'react';
import api from '../../api/client';
import { 
  Scan, 
  Calendar, 
  Activity, 
  FlaskConical,
  Calendar as CalendarIcon,
  Eye,
  Download,
  Loader,
  Image as ImageIcon,
  TrendingUp,
  Leaf,
  AlertTriangle
} from 'lucide-react';

export default function AdminDiseaseAnalyser() {
  const [scans, setScans] = useState([]);
  const [detection, setDetection] = useState({});
  const [uploads, setUploads] = useState({});
  const [treatment, setTreatment] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedScan, setSelectedScan] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDiseaseData();
  }, []);

  const fetchDiseaseData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch scans first
      const scansRes = await api.get('/admin/disease-analyser/scans').catch(() => ({ data: [] }));
      setScans(scansRes.data || []);
      
      // Fetch other data
      const [detectionRes, uploadsRes, treatmentRes] = await Promise.all([
        api.get('/admin/disease-analyser/ai-detection').catch(() => ({ data: {} })),
        api.get('/admin/disease-analyser/uploads').catch(() => ({ data: {} })),
        api.get('/admin/disease-analyser/treatment').catch(() => ({ data: {} }))
      ]);
      
      setDetection(detectionRes.data || {});
      setUploads(uploadsRes.data || {});
      setTreatment(treatmentRes.data || {});
      
      // Auto-select first scan if available
      if (scansRes.data && scansRes.data.length > 0) {
        setSelectedScan(scansRes.data[0]);
      }
    } catch (err) {
      console.error('Error fetching disease data:', err);
      setError('Failed to load disease analysis data. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity) => {
    if (!severity) return 'text-gray-400 bg-gray-900/30 border-gray-500';
    if (severity === 'High') return 'text-red-400 bg-red-900/30 border-red-500';
    if (severity === 'Medium') return 'text-yellow-400 bg-yellow-900/30 border-yellow-500';
    return 'text-green-400 bg-green-900/30 border-green-500';
  };

  const getConfidenceColor = (confidence) => {
    if (!confidence) return 'text-gray-400';
    if (confidence >= 80) return 'text-green-400';
    if (confidence >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#0b1a10]">
        <div className="text-center">
          <Loader className="w-12 h-12 text-green-500 animate-spin mx-auto mb-4" />
          <p className="text-green-300">Loading Disease Analysis Data...</p>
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
            onClick={() => fetchDiseaseData()}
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
      <div className="flex justify-between items-center mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold text-white">Disease Analyser</h1>
          <p className="text-gray-400 mt-1">AI-powered disease detection and treatment recommendations</p>
        </div>
        <button 
          onClick={() => fetchDiseaseData()}
          className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white transition"
        >
          Refresh
        </button>
      </div>

      {/* Scan Details Table */}
      <div className="rounded-2xl bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 mb-6 overflow-hidden">
        <div className="p-5 border-b border-green-900">
          <div className="flex items-center gap-2">
            <Scan className="w-5 h-5 text-green-500" />
            <h2 className="text-xl font-semibold text-white">Scan Details</h2>
            <span className="ml-auto text-sm text-gray-400">Total Scans: {scans.length}</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#0b1f10] border-b border-green-900">
              <tr>
                <th className="px-4 py-3 text-left text-green-300 font-medium">Scan ID</th>
                <th className="px-4 py-3 text-left text-green-300 font-medium">Farmer Name</th>
                <th className="px-4 py-3 text-left text-green-300 font-medium">Crop Name</th>
                <th className="px-4 py-3 text-left text-green-300 font-medium">Scan Date</th>
              </tr>
            </thead>
            <tbody>
              {scans.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-4 py-8 text-center text-gray-400">
                    No scans found
                  </td>
                </tr>
              ) : (
                scans.map((scan, idx) => (
                  <tr 
                    key={idx} 
                    className={`border-t border-green-900 hover:bg-green-900/20 transition cursor-pointer ${selectedScan?.scan_id === scan.scan_id ? 'bg-green-900/30' : ''}`}
                  >
                    <td className="px-4 py-3 text-white font-mono text-xs">{scan.scan_id || idx + 1}</td>
                    <td className="px-4 py-3 text-green-100">{scan.farmer_name || 'Unknown'}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-1 rounded-full bg-green-900/50 text-green-300 text-xs">
                        {scan.crop_name || 'N/A'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-400">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {scan.scan_date ? new Date(scan.scan_date).toLocaleDateString() : 'N/A'}
                      </div>
                    </td>
                   </tr>
                ))
              )}
            </tbody>
           </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* AI Detection */}
        <div className="rounded-2xl bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 hover:border-green-700 transition">
          <div className="p-5 border-b border-green-900">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-green-500" />
              <h2 className="text-xl font-semibold text-white">AI Detection</h2>
            </div>
          </div>
          <div className="p-5">
            <div className="space-y-4">
              <div className="bg-[#0b1f10] p-4 rounded-lg">
                <p className="text-green-300 text-sm mb-1">Detected Disease</p>
                <p className="text-2xl font-bold text-white">{detection.disease_name || 'Not Detected'}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-[#0b1f10] p-4 rounded-lg text-center">
                  <p className="text-green-300 text-sm mb-1">Confidence</p>
                  <p className={`text-3xl font-bold ${getConfidenceColor(detection.confidence_percent)}`}>
                    {detection.confidence_percent || 0}%
                  </p>
                  <div className="w-full bg-[#0b1a10] rounded-full h-2 mt-2">
                    <div 
                      className={`rounded-full h-2 ${(detection.confidence_percent || 0) >= 80 ? 'bg-green-500' : (detection.confidence_percent || 0) >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
                      style={{ width: `${detection.confidence_percent || 0}%` }}
                    ></div>
                  </div>
                </div>
                
                <div className="bg-[#0b1f10] p-4 rounded-lg text-center">
                  <p className="text-green-300 text-sm mb-1">Severity Level</p>
                  <p className={`text-xl font-bold px-3 py-1 rounded-full inline-block border ${getSeverityColor(detection.severity_level)}`}>
                    {detection.severity_level || 'Unknown'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Treatment Suggestions */}
        <div className="rounded-2xl bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 hover:border-green-700 transition">
          <div className="p-5 border-b border-green-900">
            <div className="flex items-center gap-2">
              <FlaskConical className="w-5 h-5 text-green-500" />
              <h2 className="text-xl font-semibold text-white">Treatment Suggestions</h2>
            </div>
          </div>
          <div className="p-5">
            <div className="space-y-4">
              <div className="bg-gradient-to-r from-green-900/20 to-transparent p-4 rounded-lg border-l-4 border-green-500">
                <p className="text-green-300 text-sm mb-1">🌿 Organic Solution</p>
                <p className="text-white">{treatment.organic_solution || 'Not available'}</p>
              </div>
              
              <div className="bg-gradient-to-r from-yellow-900/20 to-transparent p-4 rounded-lg border-l-4 border-yellow-500">
                <p className="text-green-300 text-sm mb-1">⚗️ Chemical Treatment</p>
                <p className="text-white">{treatment.chemical_treatment || 'Not available'}</p>
              </div>
              
              <div className="bg-gradient-to-r from-blue-900/20 to-transparent p-4 rounded-lg border-l-4 border-blue-500">
                <p className="text-green-300 text-sm mb-1">📅 Spray Schedule</p>
                <p className="text-white">{treatment.spray_schedule || 'Not available'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Uploads - Full Width */}
        <div className="rounded-2xl bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 hover:border-green-700 transition lg:col-span-2">
          <div className="p-5 border-b border-green-900">
            <div className="flex items-center gap-2">
              <Eye className="w-5 h-5 text-green-500" />
              <h2 className="text-xl font-semibold text-white">Uploads</h2>
            </div>
          </div>
          <div className="p-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Leaf Image */}
              <div className="bg-[#0b1f10] p-4 rounded-lg">
                <p className="text-green-300 text-sm mb-3 flex items-center gap-2">
                  <Leaf className="w-4 h-4" />
                  Original Leaf Image
                </p>
                <div className="aspect-video bg-[#06170a] rounded-lg overflow-hidden border border-green-800 flex items-center justify-center">
                  {uploads.leaf_image ? (
                    <img 
                      src={uploads.leaf_image} 
                      alt="Leaf" 
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.parentElement.innerHTML = '<div class="text-center text-gray-500"><ImageIcon class="w-12 h-12 mx-auto mb-2 opacity-50" /><p class="text-sm">Image failed to load</p></div>';
                      }}
                    />
                  ) : (
                    <div className="text-center text-gray-500">
                      <ImageIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No image uploaded</p>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Processed Image */}
              <div className="bg-[#0b1f10] p-4 rounded-lg">
                <p className="text-green-300 text-sm mb-3 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  Processed Image (AI Analysis)
                </p>
                <div className="aspect-video bg-[#06170a] rounded-lg overflow-hidden border border-green-800 flex items-center justify-center">
                  {uploads.processed_image ? (
                    <img 
                      src={uploads.processed_image} 
                      alt="Processed" 
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.parentElement.innerHTML = '<div class="text-center text-gray-500"><Activity class="w-12 h-12 mx-auto mb-2 opacity-50" /><p class="text-sm">Image failed to load</p></div>';
                      }}
                    />
                  ) : (
                    <div className="text-center text-gray-500">
                      <Activity className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">Processing preview</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
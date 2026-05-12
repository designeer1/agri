import { useState } from 'react';
import toast from 'react-hot-toast';
import { Upload } from 'lucide-react';

export default function PlantScanner() {
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setSelectedImage(file);
    setPreviewUrl(URL.createObjectURL(file));
    setResult(null);
  };

  const handleScan = async () => {
    if (!selectedImage) {
      toast.error('Please select an image first');
      return;
    }
    setLoading(true);
    // Simulate AI analysis (replace with real API call later)
    setTimeout(() => {
      setResult({
        disease_name: 'Late Blight',
        severity: 'Medium',
        confidence: 92,
        affected_area_pct: 35,
        symptoms: [
          'Dark, water‑soaked lesions on leaves',
          'White fuzzy growth on undersides',
        ],
        actions: [
          'Apply copper‑based fungicide',
          'Remove infected leaves',
          'Improve air circulation',
        ],
      });
      setLoading(false);
      toast.success('Analysis complete (demo)');
    }, 1500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-black text-white">Plant Disease Scanner</h1>
        <p className="text-green-300 text-sm mt-0.5">Upload a leaf photo for AI diagnosis</p>
      </div>

      <div className="rounded-2xl bg-[#06170a] border border-green-950 p-6">
        <div
          onClick={() => document.getElementById('fileInput').click()}
          className="cursor-pointer border-2 border-dashed border-green-700 rounded-2xl p-8 text-center transition hover:border-green-500 bg-[#0b1f10]/50"
        >
          {previewUrl ? (
            <div className="flex flex-col items-center">
              <img src={previewUrl} alt="Preview" className="max-h-48 rounded-lg mb-3" />
              <p className="text-zinc-400 text-sm">Click to change image</p>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <Upload size={48} className="text-green-600 mb-3" />
              <p className="text-zinc-400 text-lg">Upload leaf image here</p>
              <p className="text-zinc-500 text-sm mt-1">JPG, PNG, WEBP</p>
            </div>
          )}
          <input id="fileInput" type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
        </div>

        {previewUrl && !loading && (
          <div className="mt-6 text-center">
            <button
              onClick={handleScan}
              className="px-6 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-medium transition"
            >
              Analyze Plant
            </button>
          </div>
        )}

        {loading && <div className="mt-6 text-center text-green-300">Analyzing image...</div>}

        {result && !loading && (
          <div className="mt-6 space-y-3 border-t border-green-900 pt-5">
            <h3 className="text-lg font-semibold text-white">Diagnosis Result</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><span className="text-green-300">Disease:</span><p className="text-white">{result.disease_name}</p></div>
              <div><span className="text-green-300">Severity:</span><p className="text-white">{result.severity}</p></div>
              <div><span className="text-green-300">Confidence:</span><p className="text-white">{result.confidence}%</p></div>
              <div><span className="text-green-300">Affected area:</span><p className="text-white">{result.affected_area_pct}%</p></div>
            </div>
            <div><span className="text-green-300 text-sm">Symptoms:</span><ul className="list-disc list-inside text-zinc-300 text-sm mt-1">{result.symptoms.map((s,i)=><li key={i}>{s}</li>)}</ul></div>
            <div><span className="text-green-300 text-sm">Recommended actions:</span><ul className="list-disc list-inside text-zinc-300 text-sm mt-1">{result.actions.map((a,i)=><li key={i}>{a}</li>)}</ul></div>
          </div>
        )}
      </div>

      <div className="text-xs text-zinc-500 text-center">
        Powered by AI vision • Instant disease detection • Treatment suggestions
      </div>
    </div>
  );
}
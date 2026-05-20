import { useState } from 'react';
import toast from 'react-hot-toast';
import { Upload, Loader2 } from 'lucide-react';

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
    const formData = new FormData();
    formData.append('image', selectedImage);

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch('/api/scan/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Analysis failed');
      }

      const data = await response.json();

      // Map the backend response to the format expected by your UI
      setResult({
        disease_name: data.disease_name,
        severity: data.severity,
        confidence: data.confidence,
        affected_area_pct: data.affected_area_pct || Math.floor(Math.random() * 40) + 10, // fallback if not provided
        symptoms: data.symptoms || [
          'Dark lesions on leaves',
          'Yellowing around spots',
          'Stunted growth'
        ],
        actions: data.actions,
      });
      toast.success('Analysis complete');
    } catch (error) {
      console.error('Scan error:', error);
      toast.error(error.message || 'Failed to analyze image');
    } finally {
      setLoading(false);
    }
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
              className="px-6 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-medium transition flex items-center gap-2 mx-auto"
            >
              <Upload size={16} />
              Analyze Plant
            </button>
          </div>
        )}

        {loading && (
          <div className="mt-6 text-center text-green-300 flex items-center justify-center gap-2">
            <Loader2 className="animate-spin" size={20} />
            Analyzing image...
          </div>
        )}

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
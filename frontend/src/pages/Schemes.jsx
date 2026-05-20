// src/pages/Schemes.jsx
import { useQuery } from '@tanstack/react-query';
import api from '../api/client';
import { AlertCircle, Loader2 } from 'lucide-react';

export default function Schemes() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['schemes'],
    queryFn: async () => {
      const res = await api.get('/schemes');
      console.log('Schemes API response:', res.data);
      // If the backend returns an array directly, wrap it
      if (Array.isArray(res.data)) {
        return { schemes: res.data };
      }
      // If it returns an object without a 'schemes' key, fix it
      if (res.data && !res.data.schemes && typeof res.data === 'object') {
        // Assume the whole object is the list of schemes? Usually not, but fallback
        return { schemes: Object.values(res.data) };
      }
      return res.data;
    },
    retry: 2,
  });

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-green-500 animate-spin mb-3" />
        <p className="text-green-300">Loading government schemes...</p>
      </div>
    );
  }

  if (error) {
    console.error('Query error:', error);
    return (
      <div className="max-w-2xl mx-auto bg-red-900/20 border border-red-800 rounded-xl p-6 text-center">
        <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
        <p className="text-red-300 font-medium mb-2">Failed to load schemes</p>
        <p className="text-red-200/70 text-sm mb-4">{error.message || 'Please try again later.'}</p>
        <button
          onClick={() => refetch()}
          className="px-4 py-2 bg-red-700 hover:bg-red-600 rounded-lg text-white text-sm transition"
        >
          Try Again
        </button>
      </div>
    );
  }

  // Safely extract schemes array
  const schemes = data?.schemes || [];
  if (!schemes.length) {
    return (
      <div className="max-w-2xl mx-auto bg-yellow-900/20 border border-yellow-800 rounded-xl p-6 text-center">
        <p className="text-yellow-300">No schemes found. Please check back later.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-black text-white">🏛️ Government Schemes</h1>
        <p className="text-green-300 text-sm mt-0.5">AI‑curated schemes for farmers</p>
      </div>

      <div className="grid gap-4">
        {schemes.map((scheme, idx) => (
          <div key={scheme.name + idx} className="rounded-2xl bg-[#06170a] border border-green-900 p-5 hover:border-green-600 transition">
            <div className="flex flex-wrap justify-between items-start gap-2 mb-2">
              <h2 className="text-xl font-bold text-white">{scheme.name}</h2>
              <span className="text-xs px-2 py-1 rounded-full bg-green-900 text-green-300">
                {scheme.category}
              </span>
            </div>
            <p className="text-zinc-300 text-sm mb-2">{scheme.full_name}</p>
            <div className="grid sm:grid-cols-2 gap-3 text-sm mt-3">
              <div>
                <span className="text-green-400 font-medium">Benefit:</span>
                <p className="text-zinc-300">{scheme.benefit}</p>
              </div>
              <div>
                <span className="text-green-400 font-medium">Eligibility:</span>
                <p className="text-zinc-300">{scheme.eligibility}</p>
              </div>
            </div>
            {scheme.url && scheme.url !== "Not specified" && (
              <a
                href={scheme.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-4 text-green-400 hover:text-green-300 text-sm underline"
              >
                Official Website →
              </a>
            )}
          </div>
        ))}
      </div>

      <div className="text-xs text-zinc-500 text-center pt-4">
        Powered by OpenAI • Schemes updated regularly
      </div>
    </div>
  );
}
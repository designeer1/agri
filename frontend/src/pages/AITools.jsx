import { useState } from 'react';

export default function AITools() {
  const [searchTerm, setSearchTerm] = useState('');

  const tools = [
    { name: 'Crop Advisor',  description: 'Get personalized crop recommendations based on soil, weather, and season.' },
    { name: 'Yield Predictor', description: 'AI-powered yield forecasts with risk analysis.' },
    { name: 'Disease AI',  description: 'Identify crop diseases from leaf images and get treatment plans.' },
    { name: 'Market Forecast',  description: 'Predict price trends and find the best selling windows.' },
    { name: 'Scheme Finder',  description: 'Discover government subsidies, insurance, and credit programs.' },
    { name: 'Soil Intelligence',  description: 'Analyze soil health, nutrient deficiencies, and remediation steps.' },
  ];

  // Filter tools based on search term
  const filteredTools = tools.filter(tool =>
    tool.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tool.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header with search */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-white">AI Tools</h1>
          <p className="text-green-300 text-sm mt-0.5">Intelligent assistants for every farming decision</p>
        </div>
        <div className="relative w-full md:w-64">
          <input
            type="text"
            placeholder=" Search tools..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 rounded-xl bg-[#0b1f10] border border-green-800 text-white placeholder-zinc-500 focus:outline-none focus:border-green-600 text-sm"
          />
        </div>
      </div>

      {/* Tools Grid */}
      {filteredTools.length === 0 ? (
        <div className="text-center py-12 text-zinc-400">
          No tools match your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTools.map((tool) => (
            <div
              key={tool.name}
              className="rounded-2xl bg-[#06170a] border border-green-950 p-5 flex flex-col transition-all hover:border-green-700 hover:shadow-lg"
            >
              <div className="flex items-center gap-3 mb-3">
                <span className="text-3xl">{tool.icon}</span>
                <h2 className="text-xl font-bold text-white">{tool.name}</h2>
              </div>
              <p className="text-zinc-400 text-sm mb-4 flex-1">{tool.description}</p>
              <button className="mt-2 w-full py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-medium transition">
                Open
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Footer note */}
      <div className="mt-4 text-xs text-zinc-500 text-center">
        Powered by AI • Real‑time data • Always learning
      </div>
    </div>
  );
}
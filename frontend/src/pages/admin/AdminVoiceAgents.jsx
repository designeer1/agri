import { useEffect, useState } from 'react';
import api from '../../api/client';
import { 
  Phone, 
  Mic, 
  Play, 
  Pause, 
  TrendingUp, 
  AlertCircle,
  CheckCircle,
  Clock,
  Languages,
  BarChart3,
  Search,
  Filter,
  Calendar,
  User,
  MessageSquare,
  Headphones
} from 'lucide-react';

export default function AdminVoiceAgents() {
  const [sessions, setSessions] = useState([]);
  const [responses, setResponses] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('all');
  const [dateRange, setDateRange] = useState('last30days');
  const [playingAudio, setPlayingAudio] = useState(null);
  const [expandedResponse, setExpandedResponse] = useState(null);

  useEffect(() => {
    fetchVoiceData();
  }, [dateRange]);

  const fetchVoiceData = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams({ dateRange }).toString();
      
      const [s, r, a] = await Promise.all([
        api.get(`/admin/voice-agents/sessions?${queryParams}`).catch(() => ({ data: [] })),
        api.get(`/admin/voice-agents/responses?${queryParams}`).catch(() => ({ data: [] })),
        api.get(`/admin/voice-agents/analytics?${queryParams}`).catch(() => ({ data: {} }))
      ]);
      
      setSessions(s.data || []);
      setResponses(r.data || []);
      setAnalytics(a.data);
    } catch (err) {
      console.error('Error fetching voice data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePlayAudio = (audioUrl, responseId) => {
    if (playingAudio === responseId) {
      const audio = document.getElementById(`audio-${responseId}`);
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
      setPlayingAudio(null);
    } else {
      if (playingAudio) {
        const prevAudio = document.getElementById(`audio-${playingAudio}`);
        if (prevAudio) {
          prevAudio.pause();
          prevAudio.currentTime = 0;
        }
      }
      const audio = new Audio(audioUrl);
      audio.id = `audio-${responseId}`;
      audio.onended = () => setPlayingAudio(null);
      audio.play();
      setPlayingAudio(responseId);
    }
  };

  const filteredSessions = sessions.filter(session => {
    const matchesSearch = session.farmer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          session.session_id?.toString().includes(searchTerm);
    const matchesLanguage = selectedLanguage === 'all' || session.language === selectedLanguage;
    return matchesSearch && matchesLanguage;
  });

  const getUniqueLanguages = () => {
    const languages = [...new Set(sessions.map(s => s.language).filter(l => l))];
    return ['all', ...languages];
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen bg-[#0b1a10]">
      <div className="text-center">
        <Headphones className="w-12 h-12 text-green-500 animate-pulse mx-auto mb-4" />
        <p className="text-green-300">Loading Voice Agents Data...</p>
      </div>
    </div>
  );

  return (
    <div className="p-6 bg-[#0b1a10] min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Voice Agents</h1>
          <p className="text-gray-400 mt-1">Monitor and analyze voice agent interactions</p>
        </div>
        <div className="flex gap-3">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-4 py-2 rounded-lg bg-[#0b1f10] border border-green-800 text-white"
          >
            <option value="today">Today</option>
            <option value="last7days">Last 7 Days</option>
            <option value="last30days">Last 30 Days</option>
            <option value="last90days">Last 90 Days</option>
          </select>
          <button 
            onClick={() => fetchVoiceData()}
            className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white transition"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Most Used Language</p>
              <p className="text-2xl font-bold text-white mt-1">{analytics?.most_used_language || 'N/A'}</p>
            </div>
            <Languages className="w-10 h-10 text-green-500 opacity-70" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Failed Requests</p>
              <p className="text-2xl font-bold text-red-400 mt-1">{analytics?.failed_requests || 0}</p>
            </div>
            <AlertCircle className="w-10 h-10 text-red-500 opacity-70" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Speech Accuracy</p>
              <p className="text-2xl font-bold text-green-400 mt-1">{analytics?.speech_accuracy || 0}%</p>
            </div>
            <CheckCircle className="w-10 h-10 text-green-500 opacity-70" />
          </div>
          <div className="w-full bg-[#0b1a10] rounded-full h-2 mt-3">
            <div className="bg-green-500 rounded-full h-2" style={{ width: `${analytics?.speech_accuracy || 0}%` }}></div>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-[#06170a] to-[#0a1f10] border border-green-900 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Sessions</p>
              <p className="text-2xl font-bold text-blue-400 mt-1">{sessions.length}</p>
            </div>
            <Phone className="w-10 h-10 text-blue-500 opacity-70" />
          </div>
        </div>
      </div>

      {/* Voice Session Details Table */}
      <div className="rounded-2xl bg-[#06170a] border border-green-950 mb-6 overflow-hidden">
        <div className="p-5 border-b border-green-900">
          <div className="flex justify-between items-center flex-wrap gap-3">
            <h2 className="text-xl font-semibold text-white">Voice Session Details</h2>
            <div className="flex gap-3 flex-wrap">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-green-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search by name or ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 pr-4 py-2 rounded-lg bg-[#0b1f10] border border-green-800 text-white text-sm"
                />
              </div>
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="px-4 py-2 rounded-lg bg-[#0b1f10] border border-green-800 text-white text-sm"
              >
                {getUniqueLanguages().map(lang => (
                  <option key={lang} value={lang}>{lang === 'all' ? 'All Languages' : lang}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#0b1f10] border-b border-green-900">
              <tr>
                <th className="px-4 py-3 text-left text-green-300 font-medium">Session ID</th>
                <th className="px-4 py-3 text-left text-green-300 font-medium">Farmer Name</th>
                <th className="px-4 py-3 text-left text-green-300 font-medium">Language</th>
                <th className="px-4 py-3 text-left text-green-300 font-medium">Duration</th>
                <th className="px-4 py-3 text-left text-green-300 font-medium">Query Type</th>
                <th className="px-4 py-3 text-left text-green-300 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredSessions.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-4 py-8 text-center text-gray-400">
                    <Mic className="w-8 h-8 mx-auto mb-2 text-gray-600" />
                    No voice sessions found
                  </td>
                </tr>
              ) : (
                filteredSessions.map((session, idx) => (
                  <tr key={idx} className="border-t border-green-900 hover:bg-green-900/20 transition">
                    <td className="px-4 py-3 text-white font-mono text-xs">{session.session_id}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <User className="w-3 h-3 text-green-400" />
                        <span className="text-green-100">{session.farmer_name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-1 rounded-full bg-blue-900/50 text-blue-300 text-xs">
                        {session.language}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-gray-400" />
                        <span className="text-green-100">{session.duration}s</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-green-100">{session.query_type}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        session.status === 'success' || !session.status
                          ? 'bg-green-900/50 text-green-300' 
                          : 'bg-red-900/50 text-red-300'
                      }`}>
                        {session.status || 'Success'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* AI Responses */}
      <div className="rounded-2xl bg-[#06170a] border border-green-950 mb-6">
        <div className="p-5 border-b border-green-900">
          <h2 className="text-xl font-semibold text-white">AI Responses</h2>
          <p className="text-gray-400 text-sm mt-1">Detailed conversation logs and audio playback</p>
        </div>
        
        <div className="divide-y divide-green-900 max-h-[600px] overflow-y-auto">
          {responses.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              <MessageSquare className="w-8 h-8 mx-auto mb-2 text-gray-600" />
              No AI responses found
            </div>
          ) : (
            responses.map((response, idx) => (
              <div key={idx} className="p-5 hover:bg-green-900/10 transition">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs text-gray-500">
                      {response.timestamp || new Date().toLocaleString()}
                    </span>
                    {response.language && (
                      <span className="px-2 py-1 rounded-full bg-blue-900/50 text-blue-300 text-xs">
                        {response.language}
                      </span>
                    )}
                    {response.confidence && (
                      <span className="px-2 py-1 rounded-full bg-green-900/50 text-green-300 text-xs">
                        Confidence: {(response.confidence * 100).toFixed(1)}%
                      </span>
                    )}
                  </div>
                  {response.audio_url && (
                    <button
                      onClick={() => handlePlayAudio(response.audio_url, idx)}
                      className="flex items-center gap-2 px-3 py-1 rounded-lg bg-green-600 hover:bg-green-700 text-white text-sm transition"
                    >
                      {playingAudio === idx ? (
                        <>
                          <Pause className="w-3 h-3" />
                          Stop Audio
                        </>
                      ) : (
                        <>
                          <Play className="w-3 h-3" />
                          Play Audio
                        </>
                      )}
                    </button>
                  )}
                </div>
                
                <div className="mb-3">
                  <p className="text-green-300 text-sm font-medium mb-1 flex items-center gap-2">
                    <User className="w-3 h-3" />
                    User Query:
                  </p>
                  <p className="text-white bg-[#0b1f10] p-3 rounded-lg">{response.user_query}</p>
                </div>
                
                <div className="mb-3">
                  <p className="text-green-300 text-sm font-medium mb-1 flex items-center gap-2">
                    <Mic className="w-3 h-3" />
                    AI Reply:
                  </p>
                  <p className="text-white bg-[#0b1f10] p-3 rounded-lg">{response.ai_reply}</p>
                </div>
                
                {response.transcript && (
                  <button
                    onClick={() => setExpandedResponse(expandedResponse === idx ? null : idx)}
                    className="text-green-400 hover:text-green-300 text-sm flex items-center gap-1 mt-2"
                  >
                    {expandedResponse === idx ? '▼ Hide Transcript' : '▶ Show Transcript'}
                  </button>
                )}
                
                {expandedResponse === idx && response.transcript && (
                  <div className="mt-3 p-3 bg-[#0b1f10] rounded-lg border border-green-800">
                    <p className="text-gray-400 text-sm font-medium mb-2">Full Transcript:</p>
                    <p className="text-gray-300 text-sm whitespace-pre-wrap">{response.transcript}</p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Additional Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Language Distribution */}
        {analytics?.language_distribution && analytics.language_distribution.length > 0 && (
          <div className="rounded-2xl bg-[#06170a] border border-green-950 p-5">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-green-500" />
              Language Distribution
            </h3>
            <div className="space-y-3">
              {analytics.language_distribution.map((lang, idx) => (
                <div key={idx}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-300">{lang.language}</span>
                    <span className="text-green-400">{lang.count} requests</span>
                  </div>
                  <div className="w-full bg-[#0b1a10] rounded-full h-2">
                    <div 
                      className="bg-green-500 rounded-full h-2" 
                      style={{ width: `${(lang.count / analytics.language_distribution[0].count) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Query Type Distribution */}
        {analytics?.query_type_distribution && analytics.query_type_distribution.length > 0 && (
          <div className="rounded-2xl bg-[#06170a] border border-green-950 p-5">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-500" />
              Query Type Distribution
            </h3>
            <div className="space-y-3">
              {analytics.query_type_distribution.map((type, idx) => (
                <div key={idx}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-300">{type.type}</span>
                    <span className="text-green-400">{type.count} queries</span>
                  </div>
                  <div className="w-full bg-[#0b1a10] rounded-full h-2">
                    <div 
                      className="bg-blue-500 rounded-full h-2" 
                      style={{ width: `${(type.count / analytics.query_type_distribution[0].count) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
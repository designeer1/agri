import { useState, useRef, useEffect } from 'react';
import api from '../api/client';
import toast from 'react-hot-toast';
import { Mic, Square } from 'lucide-react';

export default function VoiceAgents() {
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [reply, setReply] = useState('');
  const [loading, setLoading] = useState(false);
  const [recentQuestions, setRecentQuestions] = useState([]);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  // Load saved questions from localStorage or set defaults
  useEffect(() => {
    const saved = localStorage.getItem('voiceRecentQuestions');
    if (saved) {
      setRecentQuestions(JSON.parse(saved));
    } else {
      // Default sample questions – exactly as in the reference image
      setRecentQuestions([
        'Fertilizer for rice crop?',
        'Weather tomorrow?',
        'Tomato disease remedy?',
      ]);
    }
  }, []);

  // Save a new question to the top of the list (max 10 items)
  const saveQuestion = (question) => {
    const updated = [question, ...recentQuestions].slice(0, 10);
    setRecentQuestions(updated);
    localStorage.setItem('voiceRecentQuestions', JSON.stringify(updated));
  };

  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorderRef.current = new MediaRecorder(stream);
    audioChunksRef.current = [];
    mediaRecorderRef.current.ondataavailable = (event) => audioChunksRef.current.push(event.data);
    mediaRecorderRef.current.onstop = async () => {
      const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.wav');
      formData.append('language', 'en-IN');
      setLoading(true);
      try {
        // 1. Transcribe speech to text
        const transcribeRes = await api.post('/voice/transcribe', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        const userQuestion = transcribeRes.data.transcript;
        setTranscript(userQuestion);
        // 2. Get AI response
        const respondRes = await api.post('/voice/respond', {
          query: userQuestion,
          agent: 'CropAdvisoryAgentFull',
          state: '',
          soil: '',
          season: '',
        });
        const aiReply = respondRes.data.reply;
        setReply(aiReply);
        // 3. Save question to recent conversations
        saveQuestion(userQuestion);
        // 4. Convert AI reply to speech and play it
        const ttsRes = await api.post('/voice/tts', { text: aiReply, language: 'en-IN' }, { responseType: 'blob' });
        const audioUrl = URL.createObjectURL(ttsRes.data);
        new Audio(audioUrl).play();
      } catch (err) {
        toast.error('Voice processing failed');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    mediaRecorderRef.current.start();
    setRecording(true);
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) mediaRecorderRef.current.stop();
    setRecording(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-black text-white">Voice Agents</h1>
        <p className="text-green-300 text-sm mt-0.5">Talk to AI in your language</p>
      </div>

      {/* Two‑column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Voice Assistant Card */}
        <div className="rounded-2xl bg-[#06170a] border border-green-950 p-6 flex flex-col items-center text-center">
          <div className="mb-4">
            <div className="w-24 h-24 rounded-full bg-[#0b1f10] border border-green-800 flex items-center justify-center">
              {!recording ? (
                <button
                  onClick={startRecording}
                  className="w-20 h-20 rounded-full bg-green-600 hover:bg-green-700 flex items-center justify-center transition"
                >
                  <Mic size={32} className="text-white" />
                </button>
              ) : (
                <button
                  onClick={stopRecording}
                  className="w-20 h-20 rounded-full bg-red-600 hover:bg-red-700 flex items-center justify-center transition"
                >
                  <Square size={24} className="text-white" />
                </button>
              )}
            </div>
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Voice Assistant</h2>
          <p className="text-zinc-400 text-sm mb-4">
            {!recording ? 'Tap to speak in Telugu, Hindi, English.' : 'Recording... tap to stop.'}
          </p>
          {loading && <p className="text-green-300 text-sm">Processing...</p>}
          {transcript && !loading && (
            <div className="mt-4 w-full text-left">
              <p className="text-green-300 text-xs uppercase mb-1">You asked:</p>
              <p className="text-white text-sm bg-[#0b1f10] p-2 rounded-lg">{transcript}</p>
            </div>
          )}
          {reply && !loading && (
            <div className="mt-3 w-full text-left">
              <p className="text-green-300 text-xs uppercase mb-1">AI replied:</p>
              <p className="text-zinc-300 text-sm bg-[#0b1f10] p-2 rounded-lg line-clamp-3">{reply}</p>
            </div>
          )}
        </div>

        {/* Recent Conversations Card */}
        <div className="rounded-2xl bg-[#06170a] border border-green-950 p-6">
          <h2 className="text-xl font-bold text-white mb-4">Recent Conversations</h2>
          {recentQuestions.length === 0 ? (
            <p className="text-zinc-500 text-sm">No conversations yet.</p>
          ) : (
            <ul className="space-y-3">
              {recentQuestions.map((q, idx) => (
                <li key={idx} className="border-b border-green-900 pb-2">
                  <p className="text-white text-sm font-medium">{q}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Footer note */}
      <div className="text-xs text-zinc-500 text-center mt-4">
        Supports multiple languages • Real‑time speech recognition • AI‑powered responses
      </div>
    </div>
  );
}
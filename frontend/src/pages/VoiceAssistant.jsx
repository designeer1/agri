import { useState, useRef } from 'react';
import api from '../api/client';
import toast from 'react-hot-toast';
import { Mic, Square, Languages } from 'lucide-react';

export default function VoiceAssistant() {
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [reply, setReply] = useState('');
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState('en-IN');
  const [history, setHistory] = useState([]);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorderRef.current = new MediaRecorder(stream);
    audioChunksRef.current = [];
    mediaRecorderRef.current.ondataavailable = (event) => audioChunksRef.current.push(event.data);
    mediaRecorderRef.current.onstop = async () => {
      const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.wav');
      formData.append('language', language);
      setLoading(true);
      try {
        // 1. Transcribe audio
        const transcribeRes = await api.post('/voice/transcribe', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        const userQuestion = transcribeRes.data.transcript;
        setTranscript(userQuestion);

        // 2. Get AI reply from OpenAI (updated endpoint)
        const respondRes = await api.post('/voice/respond', {
          query: userQuestion,
          state: '',
          soil: '',
          season: '',
          weather: null
        });
        const aiReply = respondRes.data.reply;
        setReply(aiReply);

        // 3. Update history
        setHistory(prev => [
          { question: userQuestion, answer: aiReply, timestamp: new Date() },
          ...prev
        ].slice(0, 10));

        // 4. Convert reply to speech
        const ttsRes = await api.post('/voice/tts', { text: aiReply, language }, {
          responseType: 'blob'
        });
        const audioUrl = URL.createObjectURL(ttsRes.data);
        new Audio(audioUrl).play();
      } catch (err) {
        console.error(err);
        toast.error('Voice processing failed');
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

  const languages = [
    { code: 'en-IN', name: 'English (India)' },
    { code: 'hi-IN', name: 'Hindi' },
    { code: 'te-IN', name: 'Telugu' },
    { code: 'ta-IN', name: 'Tamil' },
    { code: 'kn-IN', name: 'Kannada' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Voice Assistant</h1>
        <div className="flex items-center gap-2">
          <Languages size={18} />
          <select
            value={language}
            onChange={e => setLanguage(e.target.value)}
            className="border rounded-lg px-2 py-1 text-sm"
          >
            {languages.map(lang => (
              <option key={lang.code} value={lang.code}>{lang.name}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded shadow p-6 text-center">
          <div className="inline-flex rounded-full bg-gray-100 p-6 mb-4">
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
                <Square size={32} className="text-white" />
              </button>
            )}
          </div>
          <p className="text-gray-600 mb-4">
            {!recording ? 'Tap to speak' : 'Recording... tap to stop'}
          </p>
          {loading && <p className="text-green-600">Processing...</p>}
          {transcript && (
            <div className="mt-4 p-3 bg-gray-100 rounded">
              <p className="font-semibold">You said:</p>
              <p>{transcript}</p>
            </div>
          )}
          {reply && (
            <div className="mt-4 p-3 bg-green-50 rounded">
              <p className="font-semibold">AI Reply:</p>
              <p>{reply}</p>
            </div>
          )}
        </div>
        <div className="bg-white rounded shadow p-6">
          <h2 className="text-xl font-semibold mb-3">Conversation History</h2>
          {history.length === 0 ? (
            <p className="text-gray-500">No conversations yet.</p>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {history.map((h, i) => (
                <div key={i} className="border-b pb-2">
                  <p className="font-medium">{h.question}</p>
                  <p className="text-sm text-gray-600">{h.answer}</p>
                  <p className="text-xs text-gray-400">
                    {new Date(h.timestamp).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
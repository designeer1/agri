import { useEffect, useState } from 'react';
import api from '../../api/client';

export default function AdminNotifications() {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    api.get('/admin/notifications').then(res => setNotifications(res.data)).catch(console.error);
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Notifications</h1>
      <div className="rounded-2xl bg-[#06170a] border border-green-950 p-4">
        <div className="space-y-4">
          {notifications.map((n, i) => (
            <div key={i} className="border-b border-green-900 pb-3">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold text-white">{n.title}</span>
                <span className={`text-xs px-2 py-1 rounded-full ${n.priority === 'High' ? 'bg-red-900/50 text-red-300' : 'bg-blue-900/50 text-blue-300'}`}>{n.priority}</span>
              </div>
              <p className="text-green-100 mt-1">{n.message}</p>
              <p className="text-xs text-green-400 mt-1">{new Date(n.sent_date).toLocaleDateString()}</p>
              <p className="text-sm text-green-300">Type: {n.type}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItems = [
    { path: '/admin', label: 'Dashboard', icon: '📊' },
    { path: '/admin/farmers', label: 'Farmers', icon: '👥' },
    { path: '/admin/analytics', label: 'Analytics', icon: '📈' },
    { path: '/admin/ai-tools', label: 'AI Tools', icon: '🤖' },
    { path: '/admin/voice-agents', label: 'Voice Agents', icon: '🎙️' },
    { path: '/admin/plant-health', label: 'Plant Health Monitoring', icon: '🌿' },
    { path: '/admin/soil-tracker', label: 'Soil Tracker', icon: '🧪' },
    { path: '/admin/disease-analyser', label: 'Disease Analyzer', icon: '🔬' },
    { path: '/admin/yield-predictor', label: 'Yield Predictor', icon: '📈' },
    { path: '/admin/ml-crop-advisor', label: 'ML Crop Advisor', icon: '🤖' },
    { path: '/admin/weather', label: 'Weather Intelligence', icon: '🌤️' },
    { path: '/admin/irrigation', label: 'Irrigation Analytics', icon: '💧' },
    { path: '/admin/market', label: 'Market Intelligence', icon: '💰' },
    { path: '/admin/schemes', label: 'Govt Schemes', icon: '🏛️' },
    { path: '/admin/billing', label: 'Subscriptions / Billing', icon: '💳' },
    { path: '/admin/reports', label: 'Reports', icon: '📄' },
    { path: '/admin/notifications', label: 'Notifications', icon: '🔔' },
    { path: '/admin/settings', label: 'Settings', icon: '⚙️' },
  ];

  return (
    <div className="flex h-screen bg-green-900">
      {/* Sidebar – dark green */}
      <aside className="w-64 bg-green-900 text-white flex flex-col shadow-lg border-r border-green-800">
        <div className="p-5 text-xl font-bold border-b border-green-800">🌱 YieldAI Admin</div>
        <nav className="flex-1 overflow-y-auto py-4">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className="flex items-center gap-3 px-5 py-2.5 text-sm hover:bg-green-800 transition-colors"
            >
              <span className="text-base">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-green-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 text-left text-sm text-green-200 hover:text-white hover:bg-green-800 rounded-md px-2 py-1.5 transition"
          >
            <div className="w-8 h-8 rounded-full bg-green-700 flex items-center justify-center">
              {user?.full_name?.charAt(0) || user?.phone?.charAt(0) || 'A'}
            </div>
            <div className="flex-1 truncate">
              <div className="font-medium">{user?.full_name || 'Admin'}</div>
              <div className="text-xs text-green-300">Logout →</div>
            </div>
          </button>
        </div>
      </aside>

      {/* Main content – same dark background as farmer panel */}
      <main className="flex-1 overflow-y-auto p-6 bg-[#031108]">
        <Outlet />
      </main>
    </div>
  );
}
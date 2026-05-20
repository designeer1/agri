import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/Layout';
import AdminLayout from './components/AdminLayout';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';

// Farmer pages
import Dashboard from './pages/Dashboard';
import MyFarm from './pages/MyFarm';
import CropAdvisor from './pages/CropAdvisor';
import Farmers from './pages/Farmers';
import Analytics from './pages/Analytics';
import AITools from './pages/AITools';
import VoiceAgents from './pages/VoiceAgents';
import PlantScanner from './pages/PlantScanner';
import PlantHealth from './pages/PlantHealth';
import SoilTracker from './pages/SoilTracker';
import DiseaseAnalyser from './pages/DiseaseAnalyser';
import YieldPredictor from './pages/YieldPredictor';
import MLCropAdvisor from './pages/MLCropAdvisor';
import Weather from './pages/Weather';
import Irrigation from './pages/Irrigation';
import Market from './pages/Market';
import Schemes from './pages/Schemes';
import VoiceAssistant from './pages/VoiceAssistant';
import Profile from './pages/Profile';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminFarmers from './pages/admin/AdminFarmers';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminAITools from './pages/admin/AdminAITools';
import AdminVoiceAgents from './pages/admin/AdminVoiceAgents';
import AdminPlantHealth from './pages/admin/AdminPlantHealth';
import AdminSoilTracker from './pages/admin/AdminSoilTracker';
import AdminDiseaseAnalyser from './pages/admin/AdminDiseaseAnalyser';
import AdminYieldPredictor from './pages/admin/AdminYieldPredictor';
import AdminMLCropAdvisor from './pages/admin/AdminMLCropAdvisor';
import AdminWeather from './pages/admin/AdminWeather';
import AdminIrrigation from './pages/admin/AdminIrrigation';
import AdminMarket from './pages/admin/AdminMarket';
import AdminSchemes from './pages/admin/AdminSchemes';
import AdminBilling from './pages/admin/AdminBilling';
import AdminReports from './pages/admin/AdminReports';
import AdminNotifications from './pages/admin/AdminNotifications';
import AdminSettings from './pages/admin/AdminSettings';

// Create a QueryClient instance
const queryClient = new QueryClient();

function AppRoutes() {
  const { user, loading } = useAuth();
  
  console.log('Auth state:', { loading, user: user ? { id: user.id, role: user.role, full_name: user.full_name } : null });
  
  if (loading) return <div className="flex items-center justify-center h-screen text-white">Loading...</div>;

  if (!user) {
    return (
      <Routes>
        <Route path="/*" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    );
  }

  // Admin route
  if (user.role === 'admin') {
    console.log('Admin user detected – showing admin panel');
    return (
      <Routes>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/farmers" element={<AdminFarmers />} />
          <Route path="/admin/analytics" element={<AdminAnalytics />} />
          <Route path="/admin/ai-tools" element={<AdminAITools />} />
          <Route path="/admin/voice-agents" element={<AdminVoiceAgents />} />
          <Route path="/admin/plant-health" element={<AdminPlantHealth />} />
          <Route path="/admin/soil-tracker" element={<AdminSoilTracker />} />
          <Route path="/admin/disease-analyser" element={<AdminDiseaseAnalyser />} />
          <Route path="/admin/yield-predictor" element={<AdminYieldPredictor />} />
          <Route path="/admin/ml-crop-advisor" element={<AdminMLCropAdvisor />} />
          <Route path="/admin/weather" element={<AdminWeather />} />
          <Route path="/admin/irrigation" element={<AdminIrrigation />} />
          <Route path="/admin/market" element={<AdminMarket />} />
          <Route path="/admin/schemes" element={<AdminSchemes />} />
          <Route path="/admin/billing" element={<AdminBilling />} />
          <Route path="/admin/reports" element={<AdminReports />} />
          <Route path="/admin/notifications" element={<AdminNotifications />} />
          <Route path="/admin/settings" element={<AdminSettings />} />
          <Route path="/" element={<Navigate to="/admin" />} />
        </Route>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    );
  }

  // Normal farmer
  console.log('Normal user – showing farmer dashboard');
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Navigate to="/dashboard" />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/my-farm" element={<MyFarm />} />
        <Route path="/farmers" element={<Farmers />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/ai-tools" element={<AITools />} />
        <Route path="/voice" element={<VoiceAgents />} />
        <Route path="/plant-scanner" element={<PlantScanner />} />
        <Route path="/plant-health" element={<PlantHealth />} />
        <Route path="/soil-tracker" element={<SoilTracker />} />
        <Route path="/disease-analyser" element={<DiseaseAnalyser />} />
        <Route path="/yield-predictor" element={<YieldPredictor />} />
        <Route path="/ml-crop" element={<MLCropAdvisor />} />
        <Route path="/weather" element={<Weather />} />
        <Route path="/irrigation" element={<Irrigation />} />
        <Route path="/market" element={<Market />} />
        <Route path="/schemes" element={<Schemes />} />
        <Route path="/voice-assistant" element={<VoiceAssistant />} />
        <Route path="/profile" element={<Profile />} />
      </Route>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
    </Routes>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
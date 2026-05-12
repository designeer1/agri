import { useEffect, useState } from 'react';
import api from '../../api/client';

export default function AdminSettings() {
  const [platform, setPlatform] = useState({});
  const [apiKeys, setApiKeys] = useState({});
  const [security, setSecurity] = useState({});
  const [localization, setLocalization] = useState({});

  useEffect(() => {
    const fetch = async () => {
      const [p, a, s, l] = await Promise.all([
        api.get('/admin/settings/platform'),
        api.get('/admin/settings/api-keys'),
        api.get('/admin/settings/security'),
        api.get('/admin/settings/localization'),
      ]);
      setPlatform(p.data); setApiKeys(a.data); setSecurity(s.data); setLocalization(l.data);
    };
    fetch();
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Settings</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-[#06170a] border border-green-950 p-4">
          <h2 className="text-xl font-semibold text-white mb-2">Platform Settings</h2>
          <p className="text-green-100"><span className="text-green-300">App Name:</span> {platform.app_name}</p>
          <p className="text-green-100"><span className="text-green-300">Logo:</span> {platform.logo}</p>
          <p className="text-green-100"><span className="text-green-300">Theme:</span> {platform.theme}</p>
        </div>
        <div className="rounded-2xl bg-[#06170a] border border-green-950 p-4">
          <h2 className="text-xl font-semibold text-white mb-2">API Settings</h2>
          <p className="text-green-100"><span className="text-green-300">Gemini:</span> {apiKeys.gemini_api_key}</p>
          <p className="text-green-100"><span className="text-green-300">OpenWeather:</span> {apiKeys.openweather_api_key}</p>
          <p className="text-green-100"><span className="text-green-300">Stripe:</span> {apiKeys.stripe_keys}</p>
        </div>
        <div className="rounded-2xl bg-[#06170a] border border-green-950 p-4">
          <h2 className="text-xl font-semibold text-white mb-2">Security</h2>
          <p className="text-green-100"><span className="text-green-300">JWT Secret:</span> (hidden)</p>
          <p className="text-green-100"><span className="text-green-300">Session Timeout:</span> {security.session_timeout} min</p>
          <p className="text-green-100"><span className="text-green-300">Allowed Origins:</span> {security.allowed_origins?.join(', ')}</p>
        </div>
        <div className="rounded-2xl bg-[#06170a] border border-green-950 p-4">
          <h2 className="text-xl font-semibold text-white mb-2">Localization</h2>
          <p className="text-green-100"><span className="text-green-300">Default Language:</span> {localization.default_language}</p>
          <p className="text-green-100"><span className="text-green-300">Supported Countries:</span> {localization.supported_countries?.join(', ')}</p>
          <p className="text-green-100"><span className="text-green-300">Currency:</span> {localization.currency_settings}</p>
        </div>
      </div>
    </div>
  );
}
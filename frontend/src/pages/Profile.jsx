import { useEffect, useState } from 'react';
import api from '../api/client';
import { User, Phone, MapPin, Globe, Loader2 } from 'lucide-react';

export default function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/auth/me')
      .then(res => {
        setUser(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] bg-[#0b1a10]">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-green-500 animate-spin mx-auto mb-4" />
          <p className="text-green-300">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] bg-[#0b1a10]">
        <div className="text-center bg-red-900/20 p-8 rounded-2xl border border-red-800">
          <p className="text-red-300">Failed to load profile. Please try again later.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-[#0b1a10] min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-black text-white">👤 My Profile</h1>
        <p className="text-green-300 text-sm mt-0.5">Your personal information and farm details</p>
      </div>

      {/* Profile Card */}
      <div className="max-w-2xl rounded-2xl bg-[#06170a] border border-green-900 overflow-hidden">
        <div className="p-6 border-b border-green-900 bg-gradient-to-r from-green-900/20 to-transparent">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-green-900 flex items-center justify-center">
              <span className="text-2xl font-bold text-white">
                {user.full_name?.charAt(0) || user.phone?.charAt(0) || 'U'}
              </span>
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{user.full_name || 'Farmer'}</h2>
              <p className="text-green-400 text-sm">Verified Farmer</p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-start gap-3">
            <User className="w-5 h-5 text-green-500 mt-0.5" />
            <div>
              <p className="text-gray-400 text-sm">Full Name</p>
              <p className="text-white font-medium">{user.full_name || 'Not set'}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Phone className="w-5 h-5 text-green-500 mt-0.5" />
            <div>
              <p className="text-gray-400 text-sm">Phone Number</p>
              <p className="text-white font-medium">{user.phone || 'Not set'}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Globe className="w-5 h-5 text-green-500 mt-0.5" />
            <div>
              <p className="text-gray-400 text-sm">Country</p>
              <p className="text-white font-medium">{user.country || 'Not set'}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-green-500 mt-0.5" />
            <div>
              <p className="text-gray-400 text-sm">State</p>
              <p className="text-white font-medium">{user.state || 'Not set'}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-green-500 mt-0.5" />
            <div>
              <p className="text-gray-400 text-sm">District</p>
              <p className="text-white font-medium">{user.district || 'Not set'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Optional: Edit button (you can implement edit functionality later) */}
      <div className="mt-6">
  
      </div>
    </div>
  );
}
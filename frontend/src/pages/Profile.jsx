import { useEffect, useState } from 'react';
import api from '../api/client';

export default function Profile() {
  const [user, setUser] = useState(null);
  useEffect(() => {
    api.get('/auth/me').then(res => setUser(res.data)).catch(console.error);
  }, []);
  if (!user) return <div>Loading...</div>;
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-4">My Profile</h1>
      <div className="bg-white rounded shadow p-4">
        <p><strong>Name:</strong> {user.full_name}</p>
        <p><strong>Phone:</strong> {user.phone}</p>
        <p><strong>Country:</strong> {user.country || 'Not set'}</p>
        <p><strong>State:</strong> {user.state || 'Not set'}</p>
        <p><strong>District:</strong> {user.district || 'Not set'}</p>
      </div>
    </div>
  );
}
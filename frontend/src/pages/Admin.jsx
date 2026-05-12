import { useQuery } from '@tanstack/react-query';
import api from '../api/client';

export default function Admin() {
  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ['adminUsers'],
    queryFn: () => api.get('/admin/users').then(res => res.data),
  });
  const { data: stats } = useQuery({
    queryKey: ['adminStats'],
    queryFn: () => api.get('/admin/stats').then(res => res.data),
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">⚙️ Admin Panel</h1>
      {stats && (
        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded shadow text-center"><div className="text-2xl font-bold">{stats.total_users}</div><div>Users</div></div>
          <div className="bg-white p-4 rounded shadow text-center"><div className="text-2xl font-bold">{stats.total_farmers}</div><div>Farmers</div></div>
          <div className="bg-white p-4 rounded shadow text-center"><div className="text-2xl font-bold">{stats.total_visits}</div><div>Visits</div></div>
          <div className="bg-white p-4 rounded shadow text-center"><div className="text-2xl font-bold">{stats.total_alerts}</div><div>Alerts</div></div>
        </div>
      )}
      <h2 className="text-xl font-semibold mb-2">Users</h2>
      {usersLoading && <p>Loading...</p>}
      {users && (
        <table className="min-w-full bg-white rounded shadow">
          <thead className="bg-gray-200">
            <tr><th className="p-2">ID</th><th>Username</th><th>Full Name</th><th>Role</th><th>District</th></tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id} className="border-t">
                <td className="p-2">{user.id}</td>
                <td>{user.username}</td>
                <td>{user.full_name}</td>
                <td>{user.role}</td>
                <td>{user.district}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
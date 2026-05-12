import { useQuery } from '@tanstack/react-query';
import api from '../api/client';
import { useState } from 'react';

export default function Visits() {
  const [farmerId, setFarmerId] = useState('');
  const { data: farmers } = useQuery({
    queryKey: ['farmers'],
    queryFn: () => api.get('/farmers').then(res => res.data),
  });
  const { data: visits, refetch } = useQuery({
    queryKey: ['visits', farmerId],
    queryFn: () => api.get(`/farmers/${farmerId}/visits`).then(res => res.data),
    enabled: !!farmerId,
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">📋 Visit History</h1>
      <select
        className="border p-2 rounded mb-4"
        value={farmerId}
        onChange={(e) => setFarmerId(e.target.value)}
      >
        <option value="">Select a farmer</option>
        {farmers?.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
      </select>
      {visits && visits.length === 0 && <p>No visits recorded for this farmer.</p>}
      {visits && visits.map(visit => (
        <div key={visit.id} className="bg-white p-4 rounded shadow mb-3">
          <p><strong>Date:</strong> {new Date(visit.visited_at).toLocaleString()}</p>
          <p><strong>Season:</strong> {visit.season} | <strong>Soil:</strong> {visit.soil}</p>
          <p><strong>Crops recommended:</strong> {visit.crops_recommended?.join(', ')}</p>
          <p><strong>Notes:</strong> {visit.notes}</p>
        </div>
      ))}
    </div>
  );
}
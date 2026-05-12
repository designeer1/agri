import { useQuery } from '@tanstack/react-query';
import api from '../api/client';

export default function Schemes() {
  const { data, isLoading } = useQuery({
    queryKey: ['schemes'],
    queryFn: () => api.get('/schemes').then(res => res.data),
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">🏛️ Government Schemes</h1>
      {isLoading && <p>Loading...</p>}
      {data && (
        <div className="space-y-4">
          {data.schemes.map(scheme => (
            <div key={scheme.name} className="bg-white p-4 rounded shadow">
              <h3 className="font-bold text-lg">{scheme.name} – {scheme.full_name}</h3>
              <p><span className="font-semibold">Benefit:</span> {scheme.benefit}</p>
              <p><span className="font-semibold">Eligibility:</span> {scheme.eligibility}</p>
              <p><span className="font-semibold">Category:</span> {scheme.category}</p>
              <a href={scheme.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">More Info</a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
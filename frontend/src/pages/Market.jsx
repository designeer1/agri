import { useQuery } from '@tanstack/react-query';
import api from '../api/client';

export default function Market() {
  const { data, isLoading } = useQuery({
    queryKey: ['msp'],
    queryFn: () => api.get('/market/msp').then(res => res.data),
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">💰 Market Prices (MSP)</h1>
      {isLoading && <p>Loading...</p>}
      {data && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(data.msp).map(([crop, price]) => (
            <div key={crop} className="bg-white p-4 rounded shadow">
              <h3 className="font-bold">{crop}</h3>
              <p>MSP: ₹{price}/qtl</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
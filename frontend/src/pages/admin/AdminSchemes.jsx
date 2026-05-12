import { useEffect, useState } from 'react';
import api from '../../api/client';

export default function AdminSchemes() {
  const [schemes, setSchemes] = useState([]);
  const [application, setApplication] = useState({});
  const [coverage, setCoverage] = useState({});

  useEffect(() => {
    const fetch = async () => {
      const [s, a, c] = await Promise.all([
        api.get('/admin/schemes/details'),
        api.get('/admin/schemes/application'),
        api.get('/admin/schemes/coverage'),
      ]);
      setSchemes(s.data);
      setApplication(a.data);
      setCoverage(c.data);
    };
    fetch();
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Government Schemes</h1>
      <div className="rounded-2xl bg-[#06170a] border border-green-950 p-4">
        <h2 className="text-xl font-semibold text-white mb-4">Scheme Details</h2>
        <div className="space-y-4">
          {schemes.map(s => (
            <div key={s.name} className="border-b border-green-900 pb-3">
              <h3 className="text-lg font-bold text-white">{s.name} – {s.full_name}</h3>
              <p className="text-green-100"><span className="text-green-300">Benefit:</span> {s.benefit}</p>
              <p className="text-green-100"><span className="text-green-300">Eligibility:</span> {s.eligibility}</p>
              <p className="text-green-100"><span className="text-green-300">Category:</span> {s.category}</p>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-green-400 hover:text-green-300">Apply →</a>
            </div>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-[#06170a] border border-green-950 p-4">
          <h2 className="text-xl font-semibold text-white mb-2">Application Info</h2>
          <p className="text-green-100"><span className="text-green-300">Start Date:</span> {application.start_date}</p>
          <p className="text-green-100"><span className="text-green-300">Last Date:</span> {application.last_date}</p>
          <a href={application.apply_link} target="_blank" className="text-green-400">Apply Here</a>
        </div>
        <div className="rounded-2xl bg-[#06170a] border border-green-950 p-4">
          <h2 className="text-xl font-semibold text-white mb-2">Coverage</h2>
          <p className="text-green-100"><span className="text-green-300">Supported States:</span> {coverage.supported_states?.join(', ')}</p>
          <p className="text-green-100"><span className="text-green-300">Target Farmers:</span> {coverage.target_farmers}</p>
        </div>
      </div>
    </div>
  );
}
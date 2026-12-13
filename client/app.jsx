import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';

function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  async function load() {
    setLoading(true);
    setError('');
    try {
      const results = await Promise.all(['health', 'properties', 'sponsors'].map(async path => {
        const response = await fetch(`/api/${path}`);
        if (!response.ok) throw new Error('The API or database is unavailable. Check your terminal, then retry.');
        return response.json();
      }));
      setData({health:results[0], properties:results[1], sponsors:results[2]});
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  return <main>
    <p>DOCKER CLASSROOM STARTER</p>
    <h1>Your property application</h1>
    <p>React displays this page. Express supplies the data. PostgreSQL stores it.</p>
    <div className="status" role="status">
      {loading ? 'Checking the API and database…' : error || `API working • Database ${data?.health.database}`}
    </div>
    <p><button disabled={loading} onClick={load}>Check connection again</button></p>
    {!loading && !error && data && <>
      <h2>Example properties</h2>
      <ul>{data.properties.map(p => <li key={p.id}><strong>{p.name}</strong><br/>{p.city} · {p.bedrooms} bedrooms · ${p.rent.toLocaleString()}/month</li>)}</ul>
      <h2>Example sponsors</h2>
      <ul>{data.sponsors.map(s => <li key={s.id}><strong>Sponsored: {s.name}</strong><br/>{s.city} · {s.category}</li>)}</ul>
    </>}
    <p>All listings and sponsors are fictional demonstration data.</p>
    <p><a href="/api/health">View connection check</a> · <a href="/api/properties">View property data</a></p>
  </main>;
}
createRoot(document.getElementById('root')).render(<App/>);

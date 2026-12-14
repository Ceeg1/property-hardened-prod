import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';

const FALLBACK_IMG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='450' viewBox='0 0 800 450'%3E%3Crect fill='%23e2e8f0' width='800' height='450'/%3E%3Ctext fill='%23475569' font-family='sans-serif' font-size='24' x='50%25' y='50%25' text-anchor='middle' dominant-baseline='middle'%3EProperty Photo Unavailable%3C/text%3E%3C/svg%3E";

function PropertyImage({ src, alt }) {
  const [imgSrc, setImgSrc] = useState(src || FALLBACK_IMG);
  return (
    <img
      src={imgSrc}
      alt={alt}
      onError={() => setImgSrc(FALLBACK_IMG)}
      className="h-48 w-full object-cover"
      loading="lazy"
    />
  );
}

function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [healthRes, propsRes, sponsorsRes] = await Promise.all([
        fetch('/api/health'),
        fetch('/api/properties'),
        fetch('/api/sponsors'),
      ]);
      if (!healthRes.ok || !propsRes.ok || !sponsorsRes.ok) {
        throw new Error('Service responded with an error status');
      }
      const [health, properties, sponsors] = await Promise.all([
        healthRes.json(),
        propsRes.json(),
        sponsorsRes.json(),
      ]);
      setData({ health, properties, sponsors });
    } catch (err) {
      setError('Unable to load property listings right now. Our database may be temporarily offline.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <main id="main-content">
      <h1>Your property application</h1>
      <p>React displays this page. Express supplies the data. PostgreSQL stores it.</p>
      <div className="status" role="status">
        {loading
          ? 'Checking the API and database...'
          : error
          ? error
          : `API working • Database ${data?.health?.database ?? 'connected'}`}
      </div>
      {error && (
        <div
          role="alert"
          aria-live="assertive"
          className="my-6 rounded-lg border border-red-300 bg-red-50 p-4 text-red-900"
        >
          <h3 className="font-bold">Service Temporarily Unavailable</h3>
          <p className="mt-1 text-sm">{error}</p>
          <button
            type="button"
            onClick={load}
            disabled={loading}
            className="mt-3 rounded-md bg-red-800 px-4 py-2 text-sm font-semibold text-white"
          >
            Retry Connection
          </button>
        </div>
      )}
      <p>
        <button type="button" disabled={loading} onClick={load}>
          Check connection again
        </button>
      </p>
      {!loading && !error && data && (
        <>
          <h2>Example properties</h2>
          <ul>
            {(data.properties || []).map((p) => (
              <li key={p.id}>
                <PropertyImage src={p.image_url} alt={p.name} />
                <strong>{p.name}</strong>
                <br />
                {p.city} • {p.bedrooms} bedrooms • ${Number(p.rent).toLocaleString()}/month
              </li>
            ))}
          </ul>
          <h2>Example sponsors</h2>
          <ul>
            {(data.sponsors || []).map((s) => (
              <li key={s.id}>
                <strong>Sponsored: {s.name}</strong>
                <br />
                {s.city} • {s.category}
              </li>
            ))}
          </ul>
        </>
      )}
      <p>All listings and sponsors are fictional demonstration data.</p>
      <p>
        <a href="/api/health">View connection check</a> •{' '}
        <a href="/api/properties">View property data</a>
      </p>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);

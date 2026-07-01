import React, { useState, useEffect } from 'react';

function App() {
  const [longUrl, setLongUrl] = useState('');
  const [shortUrl, setShortUrl] = useState('');
  const [analytics, setAnalytics] = useState([]);
  const [error, setError] = useState('');

  // Fetch running dashboard logging lists from the server
  const fetchAnalytics = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/analytics');
      const data = await response.json();
      setAnalytics(data);
    } catch (err) {
      console.error("Error running tracking tables:", err);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  // Form handle submission logic payload
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setShortUrl('');

    if (!longUrl) {
      setError("Please paste a valid long URL destination first!");
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/shorten', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ long_url: longUrl }),
      });

      const data = await response.json();
      if (response.ok) {
        setShortUrl(data.short_url);
        setLongUrl('');
        fetchAnalytics(); // Refresh analytics table view immediately
      } else {
        setError(data.error || "An operational breakdown happened.");
      }
    } catch (err) {
      setError("Cannot reach backend infrastructure server on Port 5000.");
    }
  };

  return (
    <div style={{ fontFamily: 'Segoe UI, sans-serif', padding: '40px', maxWidth: '900px', margin: '0 auto', color: '#333' }}>
      <header style={{ borderBottom: '2px solid #eaeaea', paddingBottom: '10px', marginBottom: '30px' }}>
        <h1 style={{ color: '#2563eb', margin: 0 }}>🔗 Custom URL Shortener Engine</h1>
        <p style={{ color: '#666', marginTop: '5px' }}>Paste long tracking links to create production optimized codes like Bitly.</p>
      </header>

      {/* Form Submission Area */}
      <section style={{ background: '#f8fafc', padding: '25px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '40px' }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '10px' }}>
          <input
            type="text"
            placeholder="Paste your long, messy link destination here..."
            value={longUrl}
            onChange={(e) => setLongUrl(e.target.value)}
            style={{ flex: 1, padding: '12px', fontSize: '16px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
          />
          <button type="submit" style={{ background: '#2563eb', color: 'white', border: 'none', padding: '12px 24px', fontSize: '16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
            Shorten Link
          </button>
        </form>

        {error && <p style={{ color: '#ef4444', marginTop: '10px', fontWeight: '500' }}>⚠️ {error}</p>}

        {shortUrl && (
          <div style={{ marginTop: '20px', padding: '15px', background: '#dcfce7', borderRadius: '6px', border: '1px solid #bbf7d0' }}>
            <span style={{ fontWeight: 'bold', color: '#166534' }}>Success! Your Short URL is generated: </span>
            <a href={shortUrl} target="_blank" rel="noreferrer" style={{ color: '#2563eb', fontWeight: 'bold', wordBreak: 'break-all' }}>
              {shortUrl}
            </a>
          </div>
        )}
      </section>

      {/* Real-time Analytics System Output */}
      <section>
        <h2 style={{ color: '#1e293b', marginBottom: '15px' }}>📈 Dashboard Performance Tracking Logs</h2>
        {analytics.length === 0 ? (
          <p style={{ color: '#94a3b8' }}>No records saved in MongoDB yet. Shorten some metrics items to populate tracking rows.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <thead>
              <tr style={{ background: '#f1f5f9', borderBottom: '2px solid #cbd5e1' }}>
                <th style={{ padding: '12px' }}>Short Code</th>
                <th style={{ padding: '12px' }}>Target Destination (Long URL)</th>
                <th style={{ padding: '12px', textAlign: 'center' }}>Total Clicks Tracking</th>
              </tr>
            </thead>
            <tbody>
              {analytics.map((item, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '12px', fontWeight: 'bold', color: '#2563eb' }}>{item.short_code}</td>
                  <td style={{ padding: '12px', maxWidth: '400px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.long_url}</td>
                  <td style={{ padding: '12px', textAlign: 'center', fontWeight: 'bold', color: '#0f172a' }}>📊 {item.clicks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

export default App;
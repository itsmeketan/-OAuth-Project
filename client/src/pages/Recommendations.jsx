import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import ImageItem from '../components/ImageItem';

export default function Recommendations() {
  const base = import.meta.env.VITE_BASE_URL || '';
  const [loading, setLoading] = useState(false);
  const [payload, setPayload] = useState({ topTerms: [], recommendations: [] });

  useEffect(() => {
    const fetchRecs = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${base}/api/ai/recommendations`, { credentials: 'include' });
        if (!res.ok) throw new Error('Failed to fetch recommendations');
        const data = await res.json();
        setPayload(data);
      } catch (err) {
        console.error('fetchRecs error', err);
        toast.error('Failed to load recommendations');
      } finally {
        setLoading(false);
      }
    };
    fetchRecs();
  }, []);

  return (
    <div className="p-4">
      <h2 className="text-xl font-semibold">Recommended for you</h2>
      {loading ? (
        <div className="mt-4">Loading...</div>
      ) : (
        <div className="mt-4">
          <div className="mb-4">
            <h3 className="font-semibold">Your top terms:</h3>
            <div className="flex gap-2 flex-wrap mt-2">
              {(payload.topTerms || []).map((t) => (
                <span key={t} className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded text-sm">{t}</span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-semibold">Recommendations:</h3>
            <div className="flex gap-2 flex-wrap mt-2">
              {(payload.recommendations || []).map((r, idx) => (
                <button key={`${r}-${idx}`} className="bg-blue-50 dark:bg-gray-800 px-3 py-1 rounded text-sm" onClick={() => window.location.href = `/search?term=${encodeURIComponent(r)}`}>
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
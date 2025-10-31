import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import debounce from 'lodash.debounce';
import { useTheme } from '../context/ThemeContext';
import ImageItem from '../components/ImageItem';
import Autocomplete from '../components/Autocomplete';

export default function Search() {
  const base = import.meta.env.VITE_BASE_URL || '';
  const [term, setTerm] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(new Set());

  const [history, setHistory] = useState([]);
  const [topSearches, setTopSearches] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [topLoading, setTopLoading] = useState(false);
  
  const { isDark } = useTheme();

  useEffect(() => {
    const check = async () => {
      try {
        const res = await fetch(`${base}/auth/status`, { credentials: 'include' });
        const data = await res.json();
        if (!data.isAuthenticated) {
          window.location.href = '/login';
          return;
        }
        fetchHistory();
        fetchTopSearches();
      } catch (err) {
        console.error('auth check failed', err);
        toast.error('Authentication failed');
        window.location.href = '/login';
      }
    };
    check();
    // If URL has ?term=... trigger initial search
    const params = new URLSearchParams(window.location.search);
    const q = params.get('term');
    if (q) {
      setTerm(q);
      debouncedSearch(q);
    }
  }, []);

  const timeAgo = (iso) => {
    if (!iso) return '';
    const diff = Date.now() - new Date(iso).getTime();
    const sec = Math.floor(diff / 1000);
    if (sec < 60) return `${sec}s ago`;
    const min = Math.floor(sec / 60);
    if (min < 60) return `${min}m ago`;
    const hr = Math.floor(min / 60);
    if (hr < 24) return `${hr}h ago`;
    const day = Math.floor(hr / 24);
    return `${day}d ago`;
  };

  const fetchHistory = async () => {
    setHistoryLoading(true);
    try {
      const res = await fetch(`${base}/api/history`, { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch history');
      const data = await res.json();
      setHistory(data.history || []);
    } catch (err) {
      console.error('fetchHistory error', err);
      toast.error('Failed to load search history');
    } finally {
      setHistoryLoading(false);
    }
  };

  const fetchTopSearches = async () => {
    setTopLoading(true);
    try {
      const res = await fetch(`${base}/api/top-searches`, { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch top searches');
      const data = await res.json();
      setTopSearches(data.top || []);
    } catch (err) {
      console.error('fetchTopSearches error', err);
      toast.error('Failed to load top searches');
    } finally {
      setTopLoading(false);
    }
  };

  const debouncedSearch = useMemo(
    () =>
      debounce(async (searchTerm) => {
        if (!searchTerm) return;
        setLoading(true);
        setError(null);
        try {
          const res = await fetch(`${base}/api/search`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ term: searchTerm })
          });

          if (!res.ok) {
            const err = await res.json();
            throw new Error(err.message || 'Search failed');
          }

          const data = await res.json();
          setResults(data.results || []);
          toast.success(`Found ${data.results.length} images`);
          fetchHistory();
          fetchTopSearches();
        } catch (err) {
          setError(err.message);
          toast.error(err.message);
        } finally {
          setLoading(false);
        }
      }, 500),
    []
  );

  useEffect(() => {
    return () => {
      debouncedSearch.cancel();
    };
  }, [debouncedSearch]);

  const handleSearch = (e) => {
    e?.preventDefault();
    debouncedSearch(term);
  };

  const handleSelect = useCallback((id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  return (
    <div className="p-4">
      <div className="flex gap-2">
        <div className="flex-1">
          <Autocomplete
            value={term}
            onChange={(v) => {
              setTerm(v);
              // live search suggestions handled inside Autocomplete; trigger search as user types
              debouncedSearch(v);
            }}
            onSelect={(s) => {
              setTerm(s);
              debouncedSearch.cancel();
              debouncedSearch(s);
            }}
            onSubmit={() => debouncedSearch(term)}
            placeholder="Search images..."
          />
        </div>
        <button
          onClick={() => debouncedSearch(term)}
          className="bg-blue-600 text-white px-4 rounded hover:bg-blue-700 transition-colors"
        >
          Search
        </button>
      </div>

      {/* Top searches banner */}
      <div className="mt-4">
        <h3 className="font-semibold">Top Searches:</h3>
        {topLoading ? (
          <div className="h-8 w-full animate-pulse bg-gray-200 dark:bg-gray-700 rounded" />
        ) : (
          <div className="flex gap-2 flex-wrap mt-2">
            {topSearches.map((t) => (
              <span
                key={t.term}
                className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded text-sm cursor-pointer hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                onClick={() => {
                  setTerm(t.term);
                  handleSearch();
                }}
              >
                {t.term} ({t.count})
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Selected count */}
      {selected.size > 0 && (
        <div className="fixed bottom-4 right-4 bg-blue-600 text-white px-4 py-2 rounded-full shadow-lg">
          {selected.size} selected
        </div>
      )}

      {/* Results grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-4">
        {loading
          ? Array.from({ length: 8 }).map((_, i) => (
              <ImageItem key={`skeleton-${i}`} isLoading={true} />
            ))
          : results.map((img) => (
              <ImageItem
                key={img.id}
                img={img}
                isSelected={selected.has(img.id)}
                onSelect={handleSelect}
              />
            ))}
      </div>

      {/* User history */}
      <div className="mt-6">
        <h3 className="font-semibold">Search History:</h3>
        {historyLoading ? (
          <div className="h-24 w-full animate-pulse bg-gray-200 dark:bg-gray-700 rounded mt-2" />
        ) : history.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
            No recent searches
          </p>
        ) : (
          <ul className="mt-2 space-y-1 text-sm">
            {history.map((h, idx) => (
              <li
                key={`${h.term}-${idx}`}
                className="flex justify-between cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 p-2 rounded"
                onClick={() => {
                  setTerm(h.term);
                  handleSearch();
                }}
              >
                <span>{h.term}</span>
                <span className="text-gray-500 dark:text-gray-400">
                  {timeAgo(h.timestamp)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

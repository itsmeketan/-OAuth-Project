import React, { useState, useEffect, useRef } from 'react';
import debounce from 'lodash.debounce';

export default function Autocomplete({ value, onChange, onSelect, onSubmit, placeholder = 'Search images...' }) {
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const wrapperRef = useRef();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchSuggestions = async (q) => {
    if (!q) return setSuggestions([]);
    setLoading(true);
    try {
      const res = await fetch(`/api/ai/suggestions?query=${encodeURIComponent(q)}`, { credentials: 'include' });
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setSuggestions(data.suggestions || []);
      setOpen(true);
    } catch (err) {
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  };

  // debounce to prevent too many calls
  const debounced = useRef(debounce((q) => fetchSuggestions(q), 300)).current;

  useEffect(() => {
    if (value && value.length > 0) debounced(value);
    else setSuggestions([]);
  }, [value]);

  return (
    <div className="relative" ref={wrapperRef}>
      <form onSubmit={(e) => { e.preventDefault(); onSubmit && onSubmit(); setOpen(false); }}>
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => { if (suggestions.length) setOpen(true); }}
          placeholder={placeholder}
          className="w-full border p-2 rounded dark:bg-gray-800 dark:border-gray-700"
          aria-autocomplete="list"
          aria-expanded={open}
        />
      </form>

      {open && (suggestions.length > 0 || loading) && (
        <ul className="absolute z-50 left-0 right-0 mt-1 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded shadow max-h-60 overflow-auto">
          {loading ? (
            <li className="p-2 text-sm text-gray-500">Loading...</li>
          ) : (
            suggestions.map((s, i) => (
              <li
                key={`${s}-${i}`}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer text-sm"
                onClick={() => { onSelect(s); setOpen(false); }}
                role="option"
              >
                {s}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
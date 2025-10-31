import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import React, { useEffect, useState } from 'react';

export default function Navbar() {
  const { isDark, toggle } = useTheme();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const base = import.meta.env.VITE_BASE_URL || '';
    (async () => {
      try {
        const res = await fetch(`${base}/auth/status`, { credentials: 'include' });
        if (!res.ok) return;
        const data = await res.json();
        if (data && data.user && data.user.role === 'admin') setIsAdmin(true);
      } catch (err) {
        // ignore
      }
    })();
  }, []);

  return (
    <nav className="bg-gray-800 text-white p-4 shadow-lg">
      <div className="container mx-auto flex justify-between items-center">
        <div className="font-bold">MERN OAuth</div>
        <div className="flex items-center space-x-4">
          <button
            onClick={toggle}
            className="p-2 rounded-full hover:bg-gray-700 transition-colors"
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
              </svg>
            )}
          </button>
          <div className="space-x-4">
            <Link to="/login" className="hover:text-gray-300 transition-colors">Login</Link>
            <Link to="/search" className="hover:text-gray-300 transition-colors">Search</Link>
            {isAdmin && (
              <Link to="/admin" className="hover:text-gray-300 transition-colors">Admin</Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

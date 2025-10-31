import React from 'react';

export default function Login() {
  const base = process.env.REACT_APP_BASE_URL || '';

  const redirectTo = (provider) => {
    // navigates the browser to the backend auth endpoint
    window.location.href = `${base}/auth/${provider}`;
  };

  return (
    <div className="max-w-xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Login</h1>

      <div className="space-y-3">
        <button
          onClick={() => redirectTo('google')}
          className="w-full bg-white border rounded py-2 px-3 shadow-sm flex items-center justify-center"
        >
          Continue with Google
        </button>

        <button
          onClick={() => redirectTo('github')}
          className="w-full bg-gray-800 text-white rounded py-2 px-3 flex items-center justify-center"
        >
          Continue with GitHub
        </button>

        <button
          onClick={() => redirectTo('facebook')}
          className="w-full bg-blue-600 text-white rounded py-2 px-3 flex items-center justify-center"
        >
          Continue with Facebook
        </button>
      </div>
    </div>
  );
}

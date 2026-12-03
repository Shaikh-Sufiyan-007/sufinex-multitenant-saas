import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="min-h-screen font-manrope flex flex-col items-center justify-center bg-ow-lightBg dark:bg-ow-bg px-4 text-center">
      <span className="font-pixel text-xs uppercase tracking-widest text-ow-oak">CHUNK NOT FOUND</span>
      <h1 className="mt-2 text-6xl font-extrabold text-ow-emerald dark:text-ow-grass">404</h1>
      <h2 className="mt-2 text-2xl font-bold text-ow-lightText dark:text-ow-text">Page Not Found</h2>
      <p className="mt-2 text-sm text-ow-lightMuted dark:text-ow-stone">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        to="/dashboard"
        className="mt-6 inline-flex items-center px-5 py-2.5 rounded-xl text-sm font-bold text-ow-bg bg-ow-grass hover:bg-ow-emerald border-b-2 border-ow-emerald transition"
      >
        Return to Dashboard
      </Link>
    </div>
  );
};

export default NotFound;

import React from 'react';

const RouteFallback: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div
      className="w-10 h-10 rounded-full border-4 border-white/30 border-t-white animate-spin"
      role="status"
      aria-label="Loading"
    />
  </div>
);

export default RouteFallback;

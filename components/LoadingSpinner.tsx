
import React from 'react';

const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center gap-4 p-8">
      <div className="w-12 h-12 border-4 border-slate-500 border-t-emerald-400 rounded-full animate-spin"></div>
      <p className="text-slate-400">Generating your 8-week plan...</p>
    </div>
  );
};

export default LoadingSpinner;


import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-slate-900/80 backdrop-blur-sm sticky top-0 z-10 w-full border-b border-slate-700/50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="text-center">
          <h1 className="text-3xl sm:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
            Winter Break Workout Planner
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-400">
            AI-Powered 8-Week Training Schedule for Your Team
          </p>
        </div>
      </div>
    </header>
  );
};

export default Header;

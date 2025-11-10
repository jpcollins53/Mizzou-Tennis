import React, { useState } from 'react';

interface ManualInputProps {
  onParse: (text: string) => void;
  onBack: () => void;
  isLoading: boolean;
}

const placeholderText = `Example:

Week 1: Foundation Building

Monday - Lower Body Strength
- Squats: 3 sets of 10 reps
- Lunges: 3 sets of 12 reps per leg
- Calf Raises: 4 sets of 15 reps

Wednesday - Upper Body & Core
- Push-ups: 3 sets of max reps
- Plank: 3 sets, hold for 45 seconds

Friday - Full Body Conditioning
- Burpees: 3 sets of 10 reps
- Jump Rope: 5 minutes
... and so on for other weeks.
`;

const ManualInput: React.FC<ManualInputProps> = ({ onParse, onBack, isLoading }) => {
  const [text, setText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim()) {
      onParse(text);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto p-6 bg-slate-800/50 border border-slate-700 rounded-xl shadow-lg animate-fade-in">
      <h2 className="text-2xl font-bold text-slate-200">Enter Your Workout Plan</h2>
      <p className="mt-2 text-slate-400">
        Paste or type your workout plan below. Use a clear structure with weeks, days, and exercises. Our AI will parse it into a structured format.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholderText}
          rows={15}
          className="w-full p-3 bg-slate-900/70 border border-slate-600 rounded-md text-slate-300 placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
          aria-label="Workout plan text input"
        />
        <div className="flex flex-col sm:flex-row gap-4">
           <button
            type="button"
            onClick={onBack}
            disabled={isLoading}
            className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 border border-slate-600 text-base font-medium rounded-md shadow-sm text-slate-300 bg-slate-700 hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 focus:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            Back
          </button>
          <button
            type="submit"
            disabled={isLoading || !text.trim()}
            className="w-full sm:w-auto flex-grow inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 focus:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
          >
            {isLoading ? 'Parsing...' : 'Create Plan from Text'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ManualInput;

import React, { useState } from 'react';
import { TrackedExercise } from '../types';
import VideoModal from './VideoModal';

interface ExerciseDetailProps {
  exercise: TrackedExercise;
  weekIndex: number;
  dayIndex: number;
  exerciseIndex: number;
  onLogChange: (weekIndex: number, dayIndex: number, exerciseIndex: number, setIndex: number, field: 'weight' | 'reps', value: string) => void;
}

const ExerciseDetail: React.FC<ExerciseDetailProps> = ({ exercise, weekIndex, dayIndex, exerciseIndex, onLogChange }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <li className="py-3 border-b border-slate-700 last:border-b-0">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between">
          <div className="flex-1 mb-3 sm:mb-0 sm:pr-4">
            <p className="font-semibold text-slate-200">{exercise.name}</p>
            {exercise.notes && (
              <p className="text-xs text-slate-400 mt-1 italic">
                Note: {exercise.notes}
              </p>
            )}
          </div>
          <div className="flex items-center space-x-4 text-sm shrink-0">
            {exercise.videoUrl && (
              <button
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-1.5 text-sm text-emerald-400 hover:text-emerald-300 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-slate-800 rounded-md px-2 py-1"
                aria-label={`Watch demo for ${exercise.name}`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                </svg>
                <span>Demo</span>
              </button>
            )}
            <div className="text-center bg-slate-700/50 rounded-md px-3 py-1">
              <span className="font-bold text-emerald-400">{exercise.sets}</span>
              <span className="text-slate-400 text-xs block">SETS</span>
            </div>
            <div className="text-center bg-slate-700/50 rounded-md px-3 py-1">
              <span className="font-bold text-cyan-400">{exercise.reps}</span>
              <span className="text-slate-400 text-xs block">REPS</span>
            </div>
          </div>
        </div>
        
        <div className="mt-4 pl-1 sm:pl-2">
           <h4 className="text-sm font-semibold text-slate-400 mb-2">Log Your Sets:</h4>
           <div className="space-y-2">
            {exercise.loggedSets.map((log, setIndex) => (
              <div key={setIndex} className="flex items-center gap-3 text-sm flex-wrap">
                <span className="w-10 text-slate-500">Set {setIndex + 1}</span>
                <div className="flex items-center gap-2">
                  <label htmlFor={`weight-${weekIndex}-${dayIndex}-${exerciseIndex}-${setIndex}`} className="sr-only">Weight</label>
                  <input
                    id={`weight-${weekIndex}-${dayIndex}-${exerciseIndex}-${setIndex}`}
                    type="number"
                    placeholder="Weight"
                    value={log.weight}
                    onChange={(e) => onLogChange(weekIndex, dayIndex, exerciseIndex, setIndex, 'weight', e.target.value)}
                    className="w-24 bg-slate-900 border border-slate-600 rounded-md p-1.5 text-center text-slate-300 focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500"
                    aria-label={`Weight for ${exercise.name} set ${setIndex + 1}`}
                  />
                  <span className="text-slate-500">lbs</span>
                </div>
                <div className="flex items-center gap-2">
                   <label htmlFor={`reps-${weekIndex}-${dayIndex}-${exerciseIndex}-${setIndex}`} className="sr-only">Reps</label>
                   <input
                    id={`reps-${weekIndex}-${dayIndex}-${exerciseIndex}-${setIndex}`}
                    type="number"
                    placeholder="Reps"
                    value={log.reps}
                    onChange={(e) => onLogChange(weekIndex, dayIndex, exerciseIndex, setIndex, 'reps', e.target.value)}
                    className="w-24 bg-slate-900 border border-slate-600 rounded-md p-1.5 text-center text-slate-300 focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500"
                    aria-label={`Reps for ${exercise.name} set ${setIndex + 1}`}
                  />
                  <span className="text-slate-500">reps</span>
                </div>
              </div>
            ))}
           </div>
        </div>
      </li>
      {isModalOpen && exercise.videoUrl && (
        <VideoModal videoUrl={exercise.videoUrl} onClose={() => setIsModalOpen(false)} />
      )}
    </>
  );
};

export default ExerciseDetail;

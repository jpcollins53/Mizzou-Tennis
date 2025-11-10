import React from 'react';
import { TrackedWorkoutWeek } from '../types';
import ExerciseDetail from './ExerciseDetail';

interface WorkoutWeekCardProps {
  weekData: TrackedWorkoutWeek;
  weekIndex: number;
  onLogChange: (weekIndex: number, dayIndex: number, exerciseIndex: number, setIndex: number, field: 'weight' | 'reps', value: string) => void;
}

const WorkoutWeekCard: React.FC<WorkoutWeekCardProps> = ({ weekData, weekIndex, onLogChange }) => {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-cyan-500/10 hover:border-slate-600">
      <div className="p-4 sm:p-6 bg-slate-800/50">
        <div className="flex items-baseline gap-3">
            <span className="text-sm font-bold bg-slate-700 text-cyan-400 rounded-full px-3 py-1">WEEK {weekData.week}</span>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-100">{weekData.theme}</h2>
        </div>
      </div>
      <div className="p-4 sm:p-6 space-y-6">
        {weekData.dailyWorkouts.map((dayWorkout, dayIndex) => (
          <details key={dayWorkout.day} className="bg-slate-900/50 rounded-lg" open>
            <summary className="cursor-pointer p-4 font-semibold text-lg text-emerald-400 list-none flex justify-between items-center transition-colors hover:bg-slate-800/50 rounded-t-lg">
              {dayWorkout.day}: {dayWorkout.focus}
              <svg className="w-5 h-5 transition-transform transform details-arrow" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </summary>
            <div className="border-t border-slate-700 p-4">
              <ul className="space-y-2">
                {dayWorkout.exercises.map((exercise, exerciseIndex) => (
                   <ExerciseDetail 
                    key={exerciseIndex} 
                    exercise={exercise} 
                    weekIndex={weekIndex}
                    dayIndex={dayIndex}
                    exerciseIndex={exerciseIndex}
                    onLogChange={onLogChange}
                  />
                ))}
              </ul>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
};

export default WorkoutWeekCard;
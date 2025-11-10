import React, { useState, useCallback, useEffect } from 'react';
import { generateWorkoutPlan, parseWorkoutPlan } from './services/geminiService';
import { WorkoutWeek, TrackedWorkoutWeek } from './types';
import Header from './components/Header';
import Footer from './components/Footer';
import WorkoutWeekCard from './components/WorkoutWeekCard';
import LoadingSpinner from './components/LoadingSpinner';
import ManualInput from './components/ManualInput';
import ShareModal from './components/ShareModal';

type View = 'initial' | 'manualInput' | 'loading' | 'displaying' | 'error';

const App: React.FC = () => {
  const [workoutPlan, setWorkoutPlan] = useState<TrackedWorkoutWeek[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<View>('initial');
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  useEffect(() => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const planData = urlParams.get('plan');

      if (planData) {
        const decodedString = atob(planData);
        const decodedPlan = JSON.parse(decodedString);
        setWorkoutPlan(decodedPlan);
        setView('displaying');
        localStorage.setItem('workoutPlan', JSON.stringify(decodedPlan));
        window.history.replaceState({}, '', window.location.pathname);
        return;
      }

      const savedPlan = localStorage.getItem('workoutPlan');
      if (savedPlan) {
        setWorkoutPlan(JSON.parse(savedPlan));
        setView('displaying');
      }
    } catch (e) {
      console.error("Failed to load or parse workout plan.", e);
      localStorage.removeItem('workoutPlan');
      setError("The shared workout plan link is invalid or corrupted.");
      setView('error');
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  useEffect(() => {
    if (view === 'displaying' && workoutPlan) {
      localStorage.setItem('workoutPlan', JSON.stringify(workoutPlan));
    }
  }, [workoutPlan, view]);

  const transformPlanForTracking = (plan: WorkoutWeek[]): TrackedWorkoutWeek[] => {
    return plan.map(week => ({
      ...week,
      dailyWorkouts: week.dailyWorkouts.map(day => ({
        ...day,
        exercises: day.exercises.map(ex => {
          const setCount = parseInt(ex.sets, 10) || 3;
          return {
            ...ex,
            loggedSets: Array.from({ length: setCount }, () => ({ weight: '', reps: '' }))
          };
        })
      }))
    }));
  };
  
  const handleError = (err: any, context: 'generate' | 'parse') => {
      console.error(`Caught error in ${context}:`, err);
      let friendlyMessage: string;
      if (err instanceof Error) {
        if (err.message.toLowerCase().includes('api_key')) {
           friendlyMessage = "The API key is not configured. Please ensure it is set up correctly.";
        } else if (err.name === 'TypeError' || err.message.toLowerCase().includes('failed to fetch')) {
           friendlyMessage = "A network error occurred, which can cause a 'server not found' issue. Please check your internet connection and try again.";
        } else {
           friendlyMessage = `An unexpected error occurred: ${err.message}. The AI service may be temporarily unavailable.`;
        }
      } else {
        friendlyMessage = 'An unknown error occurred.';
      }
      setError(friendlyMessage);
      setView('error');
  }

  const handleGeneratePlan = useCallback(async () => {
    setView('loading');
    setIsLoading(true);
    setError(null);
    setWorkoutPlan(null);
    try {
      const plan = await generateWorkoutPlan();
      setWorkoutPlan(transformPlanForTracking(plan));
      setView('displaying');
    } catch (err: any) {
      handleError(err, 'generate');
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  const handleParsePlan = useCallback(async (text: string) => {
    setView('loading');
    setIsLoading(true);
    setError(null);
    setWorkoutPlan(null);
    try {
      const plan = await parseWorkoutPlan(text);
      setWorkoutPlan(transformPlanForTracking(plan));
      setView('displaying');
    } catch (err: any) {
      handleError(err, 'parse');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleLogChange = useCallback((weekIndex: number, dayIndex: number, exerciseIndex: number, setIndex: number, field: 'weight' | 'reps', value: string) => {
    setWorkoutPlan(prevPlan => {
        if (!prevPlan) return null;
        // Create a deep copy to ensure immutability
        const newPlan = JSON.parse(JSON.stringify(prevPlan));
        newPlan[weekIndex]
            .dailyWorkouts[dayIndex]
            .exercises[exerciseIndex]
            .loggedSets[setIndex][field] = value;
        return newPlan;
    });
  }, []);

  const clearLogs = () => {
    if (!workoutPlan) return;
    const clearedPlan = workoutPlan.map(week => ({
        ...week,
        dailyWorkouts: week.dailyWorkouts.map(day => ({
            ...day,
            exercises: day.exercises.map(ex => ({
                ...ex,
                loggedSets: ex.loggedSets.map(() => ({ weight: '', reps: '' }))
            }))
        }))
    }));
    setWorkoutPlan(clearedPlan);
  };
  
  const resetApp = () => {
      localStorage.removeItem('workoutPlan');
      setWorkoutPlan(null);
      setError(null);
      setIsLoading(false);
      setView('initial');
  };
  
  const generateShareUrl = () => {
    if (!workoutPlan) return '';
    try {
      const planString = JSON.stringify(workoutPlan);
      const encodedData = btoa(planString);
      return `${window.location.origin}${window.location.pathname}?plan=${encodedData}`;
    } catch (e) {
      console.error("Failed to create share URL", e);
      return '';
    }
  };

  const InitialState = () => (
    <div className="text-center p-8 bg-slate-800/50 border border-slate-700 rounded-xl shadow-lg">
        <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
        <h2 className="mt-4 text-xl font-semibold text-slate-200">Create Your Team's Workout Plan</h2>
        <p className="mt-2 text-slate-400">Choose an option below to get started.</p>
        <div className="mt-6 flex flex-col sm:flex-row justify-center gap-4">
             <button
                onClick={handleGeneratePlan}
                disabled={isLoading}
                className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 focus:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
            >
                Generate with AI
            </button>
             <button
                onClick={() => setView('manualInput')}
                disabled={isLoading}
                className="inline-flex items-center justify-center px-6 py-3 border border-slate-600 text-base font-medium rounded-md shadow-sm text-slate-300 bg-slate-700 hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 focus:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
                Enter My Own Plan
            </button>
        </div>
    </div>
    );
    
    const renderContent = () => {
        switch (view) {
            case 'initial':
                return <InitialState />;
            case 'manualInput':
                return <ManualInput onParse={handleParsePlan} onBack={() => setView('initial')} isLoading={isLoading} />;
            case 'loading':
                return <LoadingSpinner />;
            case 'error':
                 return (
                    <div className="text-center p-8 bg-red-900/20 border border-red-500/30 rounded-xl">
                        <h3 className="text-lg font-semibold text-red-400">An Error Occurred</h3>
                        <p className="mt-2 text-red-300 max-w-xl mx-auto">{error}</p>
                        <button
                            onClick={resetApp}
                            className="mt-6 inline-flex items-center justify-center px-5 py-2.5 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 focus:ring-offset-slate-900"
                        >
                            Start Over
                        </button>
                    </div>
                );
            case 'displaying':
                return (
                     <div className="space-y-8">
                        <div className="text-center flex flex-wrap justify-center gap-4">
                            <button
                                onClick={() => setIsShareModalOpen(true)}
                                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 border border-transparent text-sm font-medium rounded-md text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 focus:ring-offset-slate-900"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                  <path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z" />
                                </svg>
                                Share Plan
                            </button>
                             <button
                                onClick={clearLogs}
                                className="inline-flex items-center justify-center px-5 py-2.5 border border-amber-500/50 text-sm font-medium rounded-md text-amber-300 bg-amber-900/40 hover:bg-amber-800/40 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 focus:ring-offset-slate-900"
                            >
                                Clear Logged Data
                            </button>
                             <button
                                onClick={resetApp}
                                className="inline-flex items-center justify-center px-5 py-2.5 border border-slate-600 text-sm font-medium rounded-md text-slate-300 bg-slate-700 hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 focus:ring-offset-slate-900"
                            >
                                Create a New Plan
                            </button>
                        </div>
                        {workoutPlan?.map((week, index) => (
                            <WorkoutWeekCard 
                              key={week.week} 
                              weekData={week}
                              weekIndex={index}
                              onLogChange={handleLogChange} 
                            />
                        ))}
                    </div>
                );
            default:
                return <InitialState />;
        }
    }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="space-y-8">
            {renderContent()}
        </div>
      </main>
      <Footer />
      {isShareModalOpen && (
        <ShareModal 
          shareUrl={generateShareUrl()} 
          onClose={() => setIsShareModalOpen(false)} 
        />
      )}
    </div>
  );
};

export default App;
export interface LoggedSet {
  weight: string;
  reps: string;
}

export interface Exercise {
  name: string;
  sets: string;
  reps: string;
  notes?: string;
  videoUrl?: string;
}

export interface TrackedExercise extends Exercise {
  loggedSets: LoggedSet[];
}

export interface WorkoutDay {
  day: string;
  focus: string;
  exercises: Exercise[];
}

export interface TrackedWorkoutDay {
    day: string;
    focus: string;
    exercises: TrackedExercise[];
}

export interface WorkoutWeek {
  week: number;
  theme: string;
  dailyWorkouts: WorkoutDay[];
}

export interface TrackedWorkoutWeek {
    week: number;
    theme: string;
    dailyWorkouts: TrackedWorkoutDay[];
}

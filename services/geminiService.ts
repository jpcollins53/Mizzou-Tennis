import { GoogleGenAI, Type } from "@google/genai";
import { WorkoutWeek } from '../types';

const getAiClient = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        throw new Error("API_KEY environment variable not set. Please make sure it is configured.");
    }
    return new GoogleGenAI({ apiKey });
}

const workoutPlanSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            week: {
                type: Type.INTEGER,
                description: 'The week number of the workout plan.'
            },
            theme: {
                type: Type.STRING,
                description: 'The overall theme or focus for the week, e.g., "Foundation Building" or "Power Development".'
            },
            dailyWorkouts: {
                type: Type.ARRAY,
                description: 'An array of daily workout objects for the week.',
                items: {
                    type: Type.OBJECT,
                    properties: {
                        day: {
                            type: Type.STRING,
                            description: 'The designated day for the workout, e.g., "Monday" or "Day 1".'
                        },
                        focus: {
                            type: Type.STRING,
                            description: 'The specific focus of the day\'s workout, e.g., "Lower Body Strength", "Agility & Cardio".'
                        },
                        exercises: {
                            type: Type.ARRAY,
                            description: 'A list of exercises to be performed.',
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    name: {
                                        type: Type.STRING,
                                        description: 'The name of the exercise.'
                                    },
                                    sets: {
                                        type: Type.STRING,
                                        description: 'The number of sets, can be a number or a range (e.g., "3" or "3-4").'
                                    },
                                    reps: {
                                        type: Type.STRING,
                                        description: 'The number of repetitions, can be a number, range, or duration (e.g., "10", "8-12", "30 seconds").'
                                    },
                                    notes: {
                                        type: Type.STRING,
                                        description: 'Optional brief notes or instructions for the exercise.'
                                    },
                                    videoUrl: {
                                        type: Type.STRING,
                                        description: 'An optional URL to a high-quality, public-domain video demonstrating the exercise (e.g., a YouTube link).'
                                    },
                                },
                                required: ['name', 'sets', 'reps'],
                            }
                        }
                    },
                    required: ['day', 'focus', 'exercises'],
                }
            }
        },
        required: ['week', 'theme', 'dailyWorkouts'],
    }
};


export const generateWorkoutPlan = async (): Promise<WorkoutWeek[]> => {
    const prompt = `Generate a comprehensive 8-week winter break workout plan for a high school sports team (like soccer, basketball, or lacrosse). The plan should focus on maintaining and improving strength, agility, and cardiovascular fitness.

    Each week needs a specific theme (e.g., "Acclimation & Form", "Strength Endurance", "Power & Speed").
    Each week must include 3 to 4 distinct workout days.
    Each workout day must have a clear focus (e.g., "Lower Body Strength", "Upper Body Power", "Full Body Conditioning & Agility", "Active Recovery & Core").
    For each exercise, provide the name, the number of sets, and the number of repetitions (reps). Reps can be a number, a range, or a duration.
    For each exercise, also provide a URL to a public, high-quality video (like on YouTube) that clearly demonstrates the exercise form.
    Optionally, include brief, helpful notes for some exercises to clarify form or intent.

    The final output must be a valid JSON array of objects, strictly adhering to the provided schema.`;

    try {
        const ai = getAiClient();
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: workoutPlanSchema,
                temperature: 0.7
            },
        });

        const jsonText = response.text.trim();
        const workoutPlan: WorkoutWeek[] = JSON.parse(jsonText);
        return workoutPlan;
    } catch (error) {
        console.error("Error generating workout plan:", error);
        // Re-throw the original error to be handled by the UI component
        throw error;
    }
};

export const parseWorkoutPlan = async (userText: string): Promise<WorkoutWeek[]> => {
    const prompt = `You are a fitness plan parsing expert. Take the following user-provided text describing a workout plan and convert it into a valid JSON array of objects that strictly adheres to the provided schema. Infer week numbers, themes, and daily focus from the text. For each exercise, find and include a URL to a public video demonstrating the exercise. Be smart about interpreting sets and reps. The text is:\n\n---\n\n${userText}`;

    try {
        const ai = getAiClient();
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: workoutPlanSchema,
                temperature: 0.2 // Lower temperature for more deterministic parsing
            },
        });

        const jsonText = response.text.trim();
        const workoutPlan: WorkoutWeek[] = JSON.parse(jsonText);
        return workoutPlan;
    } catch (error) {
        console.error("Error parsing workout plan:", error);
        // Re-throw the original error to be handled by the UI component
        throw error;
    }
};
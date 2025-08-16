'use server';

/**
 * @fileOverview A personalized sleep recommendation AI agent.
 *
 * - getPersonalizedSleepRecommendations - A function that returns personalized sleep recommendations.
 * - PersonalizedSleepRecommendationsInput - The input type for the getPersonalizedSleepRecommendations function.
 * - PersonalizedSleepRecommendationsOutput - The return type for the getPersonalizedSleepRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PersonalizedSleepRecommendationsInputSchema = z.object({
  wakeUpTime: z.string().describe('The wake-up time of the user (e.g., 7:00 AM).'),
  bedTime: z.string().describe('The bedtime of the user (e.g., 11:00 PM).'),
  totalHoursOfSleep: z.number().describe('The total hours of sleep the user got.'),
  caffeineIntake: z.number().describe('The number of caffeinated drinks the user had.'),
  exerciseDetails: z.number().describe('The exercise duration of the user in minutes.'),
  alcoholConsumption: z.string().describe('The alcohol consumption of the user (yes/no, number of drinks).'),
  stressLevel: z.number().describe('The stress level of the user on a scale of 1-10.'),
  eveningMealTime: z.string().describe('The evening meal time of the user (e.g., 7:00 PM).'),
  screenTimeBeforeBed: z.string().describe('The screen time before bed of the user in hours and minutes.'),
});
export type PersonalizedSleepRecommendationsInput = z.infer<typeof PersonalizedSleepRecommendationsInputSchema>;

const PersonalizedSleepRecommendationsOutputSchema = z.object({
  recommendations: z.array(z.object({
    title: z.string().describe('A short, catchy title for the recommendation.'),
    description: z.string().describe('A brief explanation of the recommendation and why it helps.')
  })).describe('A list of personalized sleep recommendations, each with a title and a description.'),
});
export type PersonalizedSleepRecommendationsOutput = z.infer<typeof PersonalizedSleepRecommendationsOutputSchema>;

export async function getPersonalizedSleepRecommendations(
  input: PersonalizedSleepRecommendationsInput
): Promise<PersonalizedSleepRecommendationsOutput> {
  return personalizedSleepRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'personalizedSleepRecommendationsPrompt',
  input: {schema: PersonalizedSleepRecommendationsInputSchema},
  output: {schema: PersonalizedSleepRecommendationsOutputSchema},
  prompt: `You are an AI sleep coach that provides personalized sleep recommendations based on the user's daily habits.

  Here are the user's daily habits:
  - Wake-up time: {{wakeUpTime}}
  - Bedtime: {{bedTime}}
  - Total hours of sleep: {{totalHoursOfSleep}}
  - Caffeine intake: {{caffeineIntake}} drinks
  - Exercise duration: {{exerciseDetails}} minutes
  - Alcohol consumption: {{alcoholConsumption}}
  - Stress level: {{stressLevel}}
  - Evening meal time: {{eveningMealTime}}
  - Screen time before bed: {{screenTimeBeforeBed}}

  Based on these habits, provide 3-5 personalized sleep recommendations to help the user improve their sleep quality.
  The recommendations should be specific and actionable.
  For each recommendation, provide a short 'title' and a 'description' explaining the tip.
  Format the response as a JSON object with a 'recommendations' array.
  `,
});

const personalizedSleepRecommendationsFlow = ai.defineFlow(
  {
    name: 'personalizedSleepRecommendationsFlow',
    inputSchema: PersonalizedSleepRecommendationsInputSchema,
    outputSchema: PersonalizedSleepRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);


'use server';

import {z} from 'zod';
import {
  getPersonalizedSleepRecommendations,
  type PersonalizedSleepRecommendationsInput,
} from '@/ai/flows/personalized-sleep-recommendations';
import { answerQuestion, type AnswerQuestionInput } from '@/ai/flows/answer-question';
import { sendNotificationEmail, type SendEmailInput } from '@/ai/flows/send-notification-email';
import { auth } from '@/lib/firebase';
import { revalidatePath } from 'next/cache';

const formSchema = z.object({
  wakeUpTime: z.string(),
  bedTime: z.string(),
  totalHoursOfSleep: z.number(),
  caffeineIntake: z.number(),
  exerciseDetails: z.number(),
  alcoholConsumption: z.string(),
  stressLevel: z.number(),
  eveningMealTime: z.string(),
  screenTimeBeforeBed: z.string(),
});

type ActionResponse = {
  recommendations?: string[] | null;
  error?: string | null;
};

export async function getRecommendationsAction(
  input: PersonalizedSleepRecommendationsInput
): Promise<ActionResponse> {
  try {
    const validatedInput = formSchema.parse(input);
    const result = await getPersonalizedSleepRecommendations(validatedInput);
    return {recommendations: result.recommendations, error: null};
  } catch (error) {
    console.error('Error getting recommendations:', error);
    if (error instanceof z.ZodError) {
      return {recommendations: null, error: 'Invalid input data.'};
    }
    return {
      recommendations: null,
      error: 'An unexpected error occurred. Please try again later.',
    };
  }
}

export async function sendNotificationEmailAction(
  input: Omit<SendEmailInput, 'to' | 'name'>
): Promise<{ error?: string | null }> {
  try {
    const user = auth.currentUser;
    if (!user || !user.email) {
      return { error: "You must be logged in to perform this action."}
    }
    await sendNotificationEmail({...input, to: user.email, name: user.displayName || 'User'});
    return {};
  } catch (error) {
    console.error("Error sending notification email:", error);
    return {
      error: "An unexpected error occurred while sending the email. Please try again later.",
    };
  }
}

const questionSchema = z.object({
    question: z.string().min(1, "Question cannot be empty."),
});

type QuestionActionResponse = {
    answer?: string | null;
    error?: string | null;
}

export async function askQuestionAction(input: AnswerQuestionInput): Promise<QuestionActionResponse> {
    try {
        const validatedInput = questionSchema.parse(input);
        const result = await answerQuestion(validatedInput);
        return { answer: result.answer, error: null };
    } catch (error) {
        console.error("Error asking question:", error);
        if (error instanceof z.ZodError) {
            return { answer: null, error: "Invalid question." };
        }
        return {
            answer: null,
            error: "An unexpected error occurred. Please try again later.",
        };
    }
}

    
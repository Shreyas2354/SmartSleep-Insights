
'use server';

/**
 * @fileOverview An AI flow to answer user questions about sleep and wellness.
 * 
 * - answerQuestion - A function that returns an answer to a user's question.
 * - AnswerQuestionInput - The input type for the answerQuestion function.
 * - AnswerQuestionOutput - The return type for the answerQuestion function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AnswerQuestionInputSchema = z.object({
    question: z.string().describe("The user's question about sleep or wellness."),
});
export type AnswerQuestionInput = z.infer<typeof AnswerQuestionInputSchema>;

const AnswerQuestionOutputSchema = z.object({
    answer: z.string().describe("The AI-generated answer to the user's question."),
});
export type AnswerQuestionOutput = z.infer<typeof AnswerQuestionOutputSchema>;

export async function answerQuestion(input: AnswerQuestionInput): Promise<AnswerQuestionOutput> {
    return answerQuestionFlow(input);
}

const prompt = ai.definePrompt({
    name: 'answerQuestionPrompt',
    input: { schema: AnswerQuestionInputSchema },
    output: { schema: AnswerQuestionOutputSchema },
    prompt: `You are an AI assistant for a sleep tracking app called SmartSleep Insights. Your role is to answer user questions about sleep, health, and wellness in a helpful and concise way.

User's question: {{question}}

Provide a clear and easy-to-understand answer.
`,
});


const answerQuestionFlow = ai.defineFlow(
    {
        name: 'answerQuestionFlow',
        inputSchema: AnswerQuestionInputSchema,
        outputSchema: AnswerQuestionOutputSchema,
    },
    async (input) => {
        const { output } = await prompt(input);
        return output!;
    }
);

    
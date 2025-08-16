'use server';
/**
 * @fileOverview A flow to send a notification email to the user.
 *
 * - sendNotificationEmail - Sends an email confirming a settings change.
 * - SendEmailInput - The input type for the sendNotificationEmail function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { Resend } from 'resend';
import NotificationEmail from '@/components/emails/notification-email';
import * as React from 'react';

const SendEmailInputSchema = z.object({
    to: z.string().email().describe("The recipient's email address."),
    name: z.string().describe("The name of the recipient."),
});
export type SendEmailInput = z.infer<typeof SendEmailInputSchema>;


export async function sendNotificationEmail(input: SendEmailInput): Promise<void> {
    await sendNotificationEmailFlow(input);
}


const sendNotificationEmailFlow = ai.defineFlow(
    {
        name: 'sendNotificationEmailFlow',
        inputSchema: SendEmailInputSchema,
        outputSchema: z.void(),
    },
    async (input) => {
        const resend = new Resend(process.env.RESEND_API_KEY);

        try {
            await resend.emails.send({
                from: 'onboarding@resend.dev',
                to: input.to,
                subject: 'Your SmartSleep Notification Settings Have Been Updated',
                react: React.createElement(NotificationEmail, { name: input.name }),
            });
        } catch (error) {
            console.error('Resend API Error:', error);
            throw new Error('Failed to send email.');
        }
    }
);

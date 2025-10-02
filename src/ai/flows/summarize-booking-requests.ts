'use server';

/**
 * @fileOverview Summarizes booking request comments for quick admin review.
 *
 * - summarizeBookingRequest - A function that generates a short summary of user comments.
 * - SummarizeBookingRequestInput - The input type for the summarizeBookingRequest function.
 * - SummarizeBookingRequestOutput - The return type for the summarizeBookingRequest function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeBookingRequestInputSchema = z.object({
  comments: z
    .string()
    .describe('The comments provided by the user in the booking request.'),
});
export type SummarizeBookingRequestInput = z.infer<
  typeof SummarizeBookingRequestInputSchema
>;

const SummarizeBookingRequestOutputSchema = z.object({
  summary: z
    .string()
    .describe(
      'A short, TLDR-style summary of the user comments in the booking request.'
    ),
});
export type SummarizeBookingRequestOutput = z.infer<
  typeof SummarizeBookingRequestOutputSchema
>;

export async function summarizeBookingRequest(
  input: SummarizeBookingRequestInput
): Promise<SummarizeBookingRequestOutput> {
  return summarizeBookingRequestFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeBookingRequestPrompt',
  input: {schema: SummarizeBookingRequestInputSchema},
  output: {schema: SummarizeBookingRequestOutputSchema},
  prompt: `You are an administrator summarizing user messages.

  Create a concise summary of the following user comments:

  Comments: {{{comments}}}

  Summary: `,
});

const summarizeBookingRequestFlow = ai.defineFlow(
  {
    name: 'summarizeBookingRequestFlow',
    inputSchema: SummarizeBookingRequestInputSchema,
    outputSchema: SummarizeBookingRequestOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

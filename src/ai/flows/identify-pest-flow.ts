'use server';
/**
 * @fileOverview A pest identification AI agent.
 *
 * - identifyPest - A function that handles the pest identification process.
 */

import {ai} from '@/ai/genkit';
import { IdentifyPestInputSchema, IdentifyPestOutputSchema, type IdentifyPestInput, type IdentifyPestOutput } from '@/ai/types';
import { googleAI } from '@genkit-ai/googleai';

export async function identifyPest(input: IdentifyPestInput): Promise<IdentifyPestOutput> {
  return identifyPestFlow(input);
}

const prompt = ai.definePrompt({
  name: 'identifyPestPrompt',
  model: googleAI('gemini-pro'),
  input: {schema: IdentifyPestInputSchema},
  output: {schema: IdentifyPestOutputSchema},
  prompt: `You are an expert agricultural entomologist and botanist. Your task is to identify a potential pest from an image and user-provided notes.

Analyze the image and the user's notes to identify the pest. If it is not a pest, set the isPest flag to false and explain why.

If it is a pest, provide the following information:
1.  The common name of the pest.
2.  A detailed description of the pest.
3.  The potential impact it could have on crops.
4.  A few high-level, non-pesticide recommendations for management (e.g., introducing natural predators, crop rotation, etc.).

User Notes: {{{userNotes}}}
Pest Photo: {{media url=photoDataUri}}`,
});

const identifyPestFlow = ai.defineFlow(
  {
    name: 'identifyPestFlow',
    inputSchema: IdentifyPestInputSchema,
    outputSchema: IdentifyPestOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

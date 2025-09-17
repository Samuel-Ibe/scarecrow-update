
'use server';
/**
 * @fileOverview A flow to generate an image for the dashboard based on a text prompt.
 *
 * - generateDashboardImage - A function that creates an image from a text description.
 * - GenerateDashboardImageInput - The input type for the function.
 * - GenerateDashboardImageOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const GenerateDashboardImageInputSchema = z.object({
  prompt: z.string().describe("A text description, like a weather forecast, to be turned into an image."),
});
export type GenerateDashboardImageInput = z.infer<typeof GenerateDashboardImageInputSchema>;

const GenerateDashboardImageOutputSchema = z.object({
  imageDataUri: z.string().describe("The generated image as a data URI."),
});
export type GenerateDashboardImageOutput = z.infer<typeof GenerateDashboardImageOutputSchema>;

export async function generateDashboardImage(input: GenerateDashboardImageInput): Promise<GenerateDashboardImageOutput> {
  return generateDashboardImageFlow(input);
}

const generateDashboardImageFlow = ai.defineFlow(
  {
    name: 'generateDashboardImageFlow',
    inputSchema: GenerateDashboardImageInputSchema,
    outputSchema: GenerateDashboardImageOutputSchema,
  },
  async ({ prompt }) => {
    const { media } = await ai.generate({
      model: 'googleai/imagen-4.0-fast-generate-001',
      prompt: `A beautiful photorealistic image representing the following scene for a smart farm dashboard: "${prompt}". Style: cinematic lighting, high detail, vibrant colors, wide-angle shot.`,
       config: {
        aspectRatio: '16:9',
      },
    });

    if (!media.url) {
      throw new Error('Image generation failed to return a valid data URI.');
    }

    return {
      imageDataUri: media.url,
    };
  }
);

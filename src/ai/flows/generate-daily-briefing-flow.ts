
'use server';
/**
 * @fileOverview A flow to generate a daily farm briefing.
 *
 * - generateDailyBriefing - A function that provides a comprehensive daily summary for the farm.
 * - GenerateDailyBriefingOutput - The return type for the generateDailyBriefing function.
 */

import { ai } from '@/ai/genkit';
import { getWeatherForecastTool } from '@/ai/tools/get-weather-forecast';
import { getSystemStatusTool } from '@/ai/tools/get-system-status';
import { z } from 'zod';
import { mockDetectionFrequency } from '@/lib/mock-data';
import { googleAI } from '@genkit-ai/googleai';

const GenerateDailyBriefingOutputSchema = z.object({
  weather: z.object({
    summary: z.string().describe("A very concise, farmer-friendly summary of the day's weather. Mention temperature, chance of rain, and wind."),
  }),
  birdActivity: z.object({
    prediction: z.string().describe("A prediction of bird activity for the day, including the expected level (e.g., low, high) and a brief reason."),
  }),
  systemStatus: z.object({
    summary: z.string().describe("A summary of the system status, mentioning the number of offline nodes and any critical alerts. If all is well, state that the system is operating normally."),
  }),
});
export type GenerateDailyBriefingOutput = z.infer<typeof GenerateDailyBriefingOutputSchema>;

export async function generateDailyBriefing(location: {latitude: number, longitude: number}): Promise<GenerateDailyBriefingOutput> {
  return generateDailyBriefingFlow({ location, detectionFrequency: mockDetectionFrequency });
}

const prompt = ai.definePrompt({
  name: 'generateDailyBriefingPrompt',
  model: googleAI('gemini-pro'),
  tools: [getWeatherForecastTool, getSystemStatusTool],
  output: { schema: GenerateDailyBriefingOutputSchema },
  prompt: `You are an agricultural assistant. Your task is to provide a daily briefing for a farmer.

  Follow these steps:
  1.  Get the weather forecast for the farm's location: latitude: {{{location.latitude}}}, longitude: {{{location.longitude}}}.
  2.  Get the current system status.
  3.  Analyze the provided bird detection data.
  4.  Use the information from the tools and the data to generate a farmer-friendly briefing in the required JSON format.

  Bird Detection Frequency Data (last 24 hours):
  {{#each detectionFrequency}}
  - Time: {{time}}, Detections: {{detections}}
  {{/each}}
  `,
});

const generateDailyBriefingFlow = ai.defineFlow(
  {
    name: 'generateDailyBriefingFlow',
    inputSchema: z.object({
      location: z.object({
        latitude: z.number(),
        longitude: z.number(),
      }),
      detectionFrequency: z.array(z.any()),
    }),
    outputSchema: GenerateDailyBriefingOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);

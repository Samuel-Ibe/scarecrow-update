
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
import { mockDetectionFrequency } from '@/lib/mock-data';
import { GenerateDailyBriefingInputSchema, GenerateDailyBriefingOutputSchema, type GenerateDailyBriefingOutput } from '@/ai/types';

export async function generateDailyBriefing(location: {latitude: number, longitude: number}): Promise<GenerateDailyBriefingOutput> {
  return generateDailyBriefingFlow({ location, detectionFrequency: mockDetectionFrequency });
}

const prompt = ai.definePrompt({
  name: 'generateDailyBriefingPrompt',
  model: 'googleai/gemini-1.5-flash-latest',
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
    inputSchema: GenerateDailyBriefingInputSchema,
    outputSchema: GenerateDailyBriefingOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);

import { z } from 'zod';

// Weather Summary Flow
export const WeatherSummaryInputSchema = z.object({
  latitude: z.number().describe('The latitude for the weather forecast.'),
  longitude: z.number().describe('The longitude for the weather forecast.'),
});
export type WeatherSummaryInput = z.infer<typeof WeatherSummaryInputSchema>;

const ForecastDataSchema = z.object({
  date: z.string().describe('The date of the forecast in ISO format.'),
  tempHigh: z.number().describe('The high temperature in Celsius.'),
  tempLow: z.number().describe('The low temperature in Celsius.'),
  precipitation: z.number().describe('The precipitation amount in mm.'),
  condition: z.string().describe('A brief description of the weather condition.'),
});

export const WeatherSummaryOutputSchema = z.object({
  summary: z.string().describe('A farmer-friendly summary of the upcoming week\'s weather, highlighting key events like rain, high winds, or significant temperature changes.'),
  forecast: z.array(ForecastDataSchema).describe('The structured 7-day forecast data.'),
});
export type WeatherSummaryOutput = z.infer<typeof WeatherSummaryOutputSchema>;


// Pest Identification Flow
export const IdentifyPestInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a potential pest (insect, weed, or fungus), as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  userNotes: z.string().describe('Any additional notes from the user about where the pest was found or its behavior.').optional(),
});
export type IdentifyPestInput = z.infer<typeof IdentifyPestInputSchema>;

export const IdentifyPestOutputSchema = z.object({
  isPest: z.boolean().describe('Whether or not the image contains a recognizable agricultural pest.'),
  pestName: z.string().describe('The common name of the identified pest.'),
  description: z.string().describe("A detailed description of the pest, its lifecycle, and characteristics."),
  impact: z.string().describe("The potential impact of this pest on crops."),
  recommendations: z.string().describe("High-level, non-pesticide recommendations for managing or controlling the pest."),
});
export type IdentifyPestOutput = z.infer<typeof IdentifyPestOutputSchema>;


// Ask Farm Assistant Flow
export const AskFarmAssistantInputSchema = z.object({
  question: z.string().describe("The user's question about the farm."),
  location: z.object({
    latitude: z.number(),
    longitude: z.number(),
  }),
});
export type AskFarmAssistantInput = z.infer<typeof AskFarmAssistantInputSchema>;

export const AskFarmAssistantOutputSchema = z.object({
  answer: z.string().describe('The text response to the user\'s question.'),
  audioDataUri: z.string().describe('The audio response as a data URI.'),
});
export type AskFarmAssistantOutput = z.infer<
  typeof AskFarmAssistantOutputSchema
>;


// Generate Daily Briefing Flow
export const GenerateDailyBriefingInputSchema = z.object({
  location: z.object({
    latitude: z.number(),
    longitude: z.number(),
  }),
  detectionFrequency: z.array(z.any()),
});
export type GenerateDailyBriefingInput = z.infer<typeof GenerateDailyBriefingInputSchema>;

export const GenerateDailyBriefingOutputSchema = z.object({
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


// Predict Bird Activity Flow
const DetectionFrequencyEntrySchema = z.object({
  time: z.string().describe('The time of day (HH:MM format).'),
  detections: z.number().describe('The number of bird detections at this time.'),
});

export const PredictBirdActivityInputSchema = z.object({
  detectionFrequency: z.array(DetectionFrequencyEntrySchema).describe('A list of bird detection frequencies over a period of time.'),
});
export type PredictBirdActivityInput = z.infer<typeof PredictBirdActivityInputSchema>;

export const PredictBirdActivityOutputSchema = z.object({
  activityLevel: z
    .enum(['low', 'medium', 'high'])
    .describe('The predicted bird activity level for the next few hours.'),
  reasoning: z.string().describe('The reasoning behind the prediction, based on trends and peak times.'),
});
export type PredictBirdActivityOutput = z.infer<typeof PredictBirdActivityOutputSchema>;

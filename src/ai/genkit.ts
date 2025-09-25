import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import {googleAI as googleAIVertex} from '@genkit-ai/googleai';

export const ai = genkit({
  plugins: [
    googleAI({
      // The model name should be a string, not a function call.
      model: 'gemini-pro',
    }),
  ],
});

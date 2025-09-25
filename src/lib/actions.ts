
'use server';

import { getWeatherSummary } from "@/ai/flows/weather-summary-flow";
import { predictBirdActivity } from "@/ai/flows/predict-bird-activity";
import { generateDailyBriefing } from "@/ai/flows/generate-daily-briefing-flow";
import { askFarmAssistant } from "@/ai/flows/ask-farm-assistant-flow";
import { mockDetectionFrequency } from "./mock-data";
import { cookies } from "next/headers";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { adminApp } from "./firebase-admin";


type FormState = {
    message: string | null;
    result?: any;
    history?: any[];
    imageUrl?: string | null;
};

async function getAuthenticatedUser() {
    try {
        const sessionCookie = cookies().get("__session")?.value || "";
        const decodedClaims = await getAuth(adminApp).verifySessionCookie(sessionCookie, true);
        const userDoc = await getFirestore(adminApp).collection('users').doc(decodedClaims.uid).get();
        if (!userDoc.exists) {
            return null;
        }
        return { uid: userDoc.id, ...userDoc.data() };
    } catch (error) {
        console.warn("Could not verify session cookie. User is likely not authenticated.", error);
        return null;
    }
}


// A mock function to get the user's configured farm location.
// In a real app, this would come from the user's profile in a database.
async function getFarmLocation() {
    const user = await getAuthenticatedUser();
    if (user?.farmInfo?.latitude && user?.farmInfo?.longitude) {
         return {
            latitude: parseFloat(user.farmInfo.latitude),
            longitude: parseFloat(user.farmInfo.longitude),
        };
    }
   
    return {
        latitude: 36.7783, // Default to Fresno, CA
        longitude: -119.4179
    }
}

export async function getWeatherForecastAction(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  try {
    const location = await getFarmLocation();
    const result = await getWeatherSummary({ 
        latitude: location.latitude, 
        longitude: location.longitude 
    });
    return { message: null, result };
  } catch (e: any) {
    console.error(e);
    return { message: e.message || "An unexpected error occurred." };
  }
}

export async function predictBirdActivityAction(
    prevState: FormState,
    formData: FormData
  ): Promise<FormState> {
    try {
      // In a real app, this data would be fetched from a database.
      const result = await predictBirdActivity({ detectionFrequency: mockDetectionFrequency });
      return { message: null, result };
    } catch (e: any) {
      console.error(e);
      return { message: e.message || "An unexpected error occurred." };
    }
}

export async function generateDailyBriefingAction(
    prevState: FormState,
    formData: FormData
): Promise<FormState> {
    try {
      const location = await getFarmLocation();
      const result = await generateDailyBriefing(location);
      return { message: null, result };
    } catch (e: any) {
      console.error(e);
      return { message: e.message || "An unexpected error occurred." };
    }
}


export async function askFarmAssistantAction(
    prevState: FormState,
    formData: FormData
): Promise<FormState> {
    const question = formData.get('question') as string;
    if (!question) {
        return { message: 'Please enter a question.', history: prevState.history };
    }

    const newHistory = [...(prevState.history || []), { role: 'user', text: question }];

    try {
        const user = await getAuthenticatedUser();

        const farmInfo = {
            name: user?.farmInfo?.name || "the user's farm",
            size: user?.farmInfo?.size || "an unknown size",
            latitude: user?.farmInfo?.latitude ? parseFloat(user.farmInfo.latitude) : 36.7783,
            longitude: user?.farmInfo?.longitude ? parseFloat(user.farmInfo.longitude) : -119.4179
        }
        
        const result = await askFarmAssistant({ question, farmInfo });
        
        const assistantMessage = {
            role: 'assistant',
            text: result.answer,
            audioDataUri: result.audioDataUri,
        };

        return { 
            message: null, 
            history: [...newHistory, assistantMessage]
        };

    } catch (e: any) {
      console.error(e);
      return { message: e.message || "An unexpected error occurred.", history: newHistory };
    }
}

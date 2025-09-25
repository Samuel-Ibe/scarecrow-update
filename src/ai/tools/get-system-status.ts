'use server';

/**
 * @fileOverview A tool for fetching the farm's system status from Firestore.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { adminApp } from '@/lib/firebase-admin';
import { cookies } from 'next/headers';
import { getAuth } from 'firebase-admin/auth';
import { startOfToday } from 'date-fns';

async function getAuthenticatedUserFarmId(): Promise<string | null> {
    try {
        const sessionCookie = cookies().get("__session")?.value || "";
        const decodedClaims = await getAuth(adminApp).verifySessionCookie(sessionCookie, true);
        const userDoc = await getFirestore(adminApp).collection('users').doc(decodedClaims.uid).get();
        if (!userDoc.exists) return null;
        return userDoc.data()?.farmId || null;
    } catch (error) {
        console.warn("Auth error in getSystemStatus tool:", error);
        return null;
    }
}


export const getSystemStatusTool = ai.defineTool(
  {
    name: 'getSystemStatus',
    description: 'Returns a summary of the farm\'s system status, including node health and recent critical alerts.',
    inputSchema: z.object({}), // No input needed
    outputSchema: z.object({
        offlineNodes: z.number().describe('The number of nodes currently inactive or in an error state.'),
        lowBatteryNodes: z.number().describe('The number of nodes with low battery.'),
        criticalAlertsToday: z.number().describe('The number of "high" severity alerts for the current day.'),
    }),
  },
  async () => {
    const farmId = await getAuthenticatedUserFarmId();
    if (!farmId) {
        // Return zero-values if user/farm can't be determined.
        return { offlineNodes: 0, lowBatteryNodes: 0, criticalAlertsToday: 0 };
    }

    const db = getFirestore(adminApp);

    // Fetch nodes
    const nodesRef = db.collection(`farms/${farmId}/nodes`);
    const nodesSnapshot = await nodesRef.get();
    const nodes = nodesSnapshot.docs.map(doc => doc.data());

    // Fetch alerts for today
    const todayStart = Timestamp.fromDate(startOfToday());
    const alertsRef = db.collection(`farms/${farmId}/alerts`);
    const alertsQuery = alertsRef.where('severity', '==', 'high').where('timestamp', '>=', todayStart);
    const alertsSnapshot = await alertsQuery.get();

    // Calculate stats
    const offlineNodes = nodes.filter(n => n.status === 'inactive' || n.health === 'error').length;
    const lowBatteryNodes = nodes.filter(n => n.battery < 20).length;
    const criticalAlertsToday = alertsSnapshot.size;
    
    return {
        offlineNodes,
        lowBatteryNodes,
        criticalAlertsToday,
    };
  }
);

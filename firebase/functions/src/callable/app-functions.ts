
import { onCall, HttpsError } from "firebase-functions/v2/https";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";

const db = getFirestore();
const auth = getAuth();

/**
 * TEMPORARY: Callable function to set the 'admin' custom claim on a user.
 * Call this once for your admin user, then consider removing it for security.
 */
export const setAdminRole = onCall(async (request) => {
    // This function should only be called by an already authenticated user.
    // For setup, you can call it as any logged-in user.
    if (!request.auth) {
        throw new HttpsError("unauthenticated", "You must be logged in to call this function.");
    }

    // IMPORTANT: Replace this with the UID of the user you want to make an admin.
    const adminUid = "G3MZIL5zStW0ZnzYljBczrEHH352"; 

    try {
        // Set the custom claim
        await auth.setCustomUserClaims(adminUid, { role: 'admin' });

        // Optional: Update the user's document in Firestore as well for client-side checks
        await db.collection('users').doc(adminUid).update({ role: 'admin' });

        return { success: true, message: `Admin role set for user ${adminUid}. Please log out and log back in for changes to take effect.` };

    } catch (error) {
        console.error("Error setting custom claim:", error);
        throw new HttpsError("internal", "An error occurred while setting the admin role.");
    }
});


/**
 * Callable function to add a new node to a farm.
 */
export const addNode = onCall(async (request) => {
    if (!request.auth) {
        throw new HttpsError("unauthenticated", "You must be logged in.");
    }
    const { farmId, x, y } = request.data;
    if (!farmId || x === undefined || y === undefined) {
        throw new HttpsError("invalid-argument", "Required fields are missing.");
    }

    // Logic to generate a new node ID
    const nodesRef = db.collection(`farms/${farmId}/nodes`);
    const snapshot = await nodesRef.get();
    const highestId = snapshot.docs.reduce((max, doc) => {
        const idNum = parseInt(doc.id.replace('FS-N', ''), 10);
        return idNum > max ? idNum : max;
    }, 0);
    const newNodeId = `FS-N${String(highestId + 1).padStart(3, '0')}`;
    
    await nodesRef.doc(newNodeId).set({
        id: newNodeId,
        location: { x, y },
        status: 'inactive',
        battery: 100,
        health: 'ok',
        lastPing: null,
    });

    return { success: true, nodeId: newNodeId };
});

/**
 * Callable function to remove a node from a farm.
 */
export const removeNode = onCall(async (request) => {
     if (!request.auth) {
        throw new HttpsError("unauthenticated", "You must be logged in.");
    }
    const { farmId, nodeId } = request.data;
    if (!farmId || !nodeId) {
        throw new HttpsError("invalid-argument", "Required fields are missing.");
    }
    
    await db.doc(`farms/${farmId}/nodes/${nodeId}`).delete();

    return { success: true, message: `Node ${nodeId} removed.` };
});


/**
 * Callable function to send a command to a node.
 * This is a placeholder. A real implementation would use FCM or IoT Core.
 */
export const sendNodeCommand = onCall((request) => {
    if (!request.auth) {
        throw new HttpsError("unauthenticated", "You must be logged in.");
    }
    const { nodeId, farmId, command } = request.data;
    
    console.log(`Simulating sending command '${command}' to node '${nodeId}' on farm '${farmId}'.`);
    // In a real app:
    // const payload = { data: { command } };
    // await getMessaging().sendToDevice(deviceRegistrationToken, payload);

    return { success: true, message: `Command '${command}' sent to node ${nodeId}.`};
});

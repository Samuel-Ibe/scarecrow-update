
import * as admin from 'firebase-admin';

if (!admin.apps.length) {
    try {
        admin.initializeApp({
            credential: admin.credential.applicationDefault(),
        });
    } catch(e: any) {
        console.error("Firebase Admin initialization error", e.stack);
    }
}

export const adminApp = admin.app();

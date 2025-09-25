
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

// The admin.app() call was failing because it was being called before initialization was guaranteed.
// This ensures we get the app instance only after it's been initialized.
export const adminApp = admin.apps[0] as admin.app.App;

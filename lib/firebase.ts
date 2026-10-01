/**
 * Firebase Realtime DB client - reads live delivery tracking
 * (/tracking/{restaurant_order_id}) written by the backend on offer-accept
 * and by delivery_boy_app's live GPS pings once a delivery is out for
 * delivery. Auth is via a custom token minted by the backend
 * (GET /auth/firebase-token, already used elsewhere in this app's api client),
 * not Firebase's own email/phone auth, so RTDB rules can scope each customer
 * to their own order's tracking node.
 */
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, signInWithCustomToken, type Auth } from 'firebase/auth';
import { getDatabase, ref, onValue, type Database, type Unsubscribe } from 'firebase/database';

const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.databaseURL);

let app: FirebaseApp | undefined;
let auth: Auth | undefined;
let db: Database | undefined;

function getFirebaseApp(): FirebaseApp {
    if (!app) {
        app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    }
    return app;
}

function getFirebaseAuth(): Auth {
    if (!auth) {
        auth = getAuth(getFirebaseApp());
    }
    return auth;
}

function getFirebaseDb(): Database {
    if (!db) {
        db = getDatabase(getFirebaseApp());
    }
    return db;
}

export async function signInToFirebase(customToken: string) {
    await signInWithCustomToken(getFirebaseAuth(), customToken);
}

export function watchTracking(
    restaurantOrderId: string,
    callback: (data: Record<string, unknown> | null) => void,
    onError?: (error: Error) => void,
): Unsubscribe {
    return onValue(
        ref(getFirebaseDb(), `/tracking/${restaurantOrderId}`),
        (snapshot) => callback(snapshot.val()),
        (error) => onError?.(error),
    );
}

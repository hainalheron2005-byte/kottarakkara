/**
 * Firebase Configuration & Modular SDK (v11.6.0) Initialization
 * --------------------------------------------------------------------------
 * Reads values from window.__ENV__ (defined in env.js) with direct fallback
 * to the existing Kottarakkara WebGIS Firebase project (webgis-41baf).
 *
 * IMPORTANT: Never place private service-account credentials or Admin SDK
 * keys in frontend files.
 */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js';

const env = (typeof window !== 'undefined' && window.__ENV__) ? window.__ENV__ : {};

export const firebaseConfig = {
  apiKey: env.FIREBASE_API_KEY || 'AIzaSyDDJU5ZdqSJD6sYKnDdFbkrV0eR0oy_IL8',
  authDomain: env.FIREBASE_AUTH_DOMAIN || 'webgis-41baf.firebaseapp.com',
  projectId: env.FIREBASE_PROJECT_ID || 'webgis-41baf',
  storageBucket: env.FIREBASE_STORAGE_BUCKET || 'webgis-41baf.firebasestorage.app',
  messagingSenderId: env.FIREBASE_MESSAGING_SENDER_ID || '141706474249',
  appId: env.FIREBASE_APP_ID || '1:141706474249:web:16d90439e4670b7bfe99d8'
};

export function isFirebaseConfigured() {
  return Boolean(
    firebaseConfig.apiKey &&
    !firebaseConfig.apiKey.startsWith('YOUR_') &&
    firebaseConfig.authDomain &&
    !firebaseConfig.authDomain.startsWith('YOUR_') &&
    firebaseConfig.projectId &&
    !firebaseConfig.projectId.startsWith('YOUR_') &&
    firebaseConfig.appId &&
    !firebaseConfig.appId.startsWith('YOUR_')
  );
}

let app = null;
let auth = null;
let db = null;

if (isFirebaseConfigured()) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
}

export { app, auth, db };

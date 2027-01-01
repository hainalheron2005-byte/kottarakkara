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
import {
  collection,
  doc,
  getDoc,
  getFirestore,
  onSnapshot,
  query,
  where
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js';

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

/**
 * Subscribes to `contributed_locations` using rule-compliant queries:
 *  - Admins read the full collection.
 *  - Ordinary authenticated users merge `status == 'approved'` and `uid == user.uid`
 *    so other users' pending/hidden/rejected records are never queried.
 */
export function subscribeContributedLocations(user, onData, onError) {
  if (!db || !user) return () => {};
  let cancelled = false;
  let cleanup = () => {};

  (async () => {
    let isActiveAdmin = false;
    try {
      const prof = await getDoc(doc(db, 'users', user.uid));
      isActiveAdmin = prof.exists() && prof.data().role === 'admin' && prof.data().active !== false;
    } catch {
      isActiveAdmin = false;
    }

    if (cancelled) return;

    const col = collection(db, 'contributed_locations');
    if (isActiveAdmin) {
      cleanup = onSnapshot(col, snap => {
        if (!cancelled) onData(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      }, err => {
        if (!cancelled && onError) onError(err, []);
      });
      return;
    }

    const approvedMap = new Map();
    const mineMap = new Map();
    let approvedLoaded = false;
    let mineLoaded = false;
    let approvedError = null;
    let mineError = null;

    const emit = () => {
      if (cancelled) return;
      const merged = Array.from(new Map([...approvedMap, ...mineMap]).values());
      const activeError = approvedError || mineError;
      if (activeError) {
        if (onError) onError(activeError, merged);
        return;
      }
      if (!approvedLoaded && !mineLoaded) return;
      onData(merged);
    };

    const unsubApproved = onSnapshot(query(col, where('status', '==', 'approved')), snap => {
      approvedError = null;
      approvedLoaded = true;
      approvedMap.clear();
      snap.docs.forEach(d => approvedMap.set(d.id, { id: d.id, ...d.data() }));
      emit();
    }, err => {
      approvedLoaded = true;
      approvedError = err;
      emit();
    });

    const unsubMine = onSnapshot(query(col, where('uid', '==', user.uid)), snap => {
      mineError = null;
      mineLoaded = true;
      mineMap.clear();
      snap.docs.forEach(d => mineMap.set(d.id, { id: d.id, ...d.data() }));
      emit();
    }, err => {
      mineLoaded = true;
      mineError = err;
      emit();
    });

    cleanup = () => { unsubApproved(); unsubMine(); };
  })();

  return () => {
    cancelled = true;
    cleanup();
  };
}

export { app, auth, db };

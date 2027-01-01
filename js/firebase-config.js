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
    let roleCheckError = null;
    try {
      const prof = await getDoc(doc(db, 'users', user.uid));
      isActiveAdmin = prof.exists() && prof.data().role === 'admin' && prof.data().active !== false;
    } catch (e) {
      roleCheckError = e;
    }

    if (cancelled) return;

    const col = collection(db, 'contributed_locations');
    if (isActiveAdmin) {
      const diag = {
        uid: user.uid,
        isActiveAdmin: true,
        roleCheckError: roleCheckError ? `${roleCheckError.code}: ${roleCheckError.message}` : null,
        approvedReceived: true,
        approvedCount: 0,
        includesVcskx: false,
        mineCount: 0,
        approvedError: null,
        mineError: null
      };
      cleanup = onSnapshot(col, snap => {
        if (cancelled) return;
        const docs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        diag.approvedCount = docs.length;
        diag.includesVcskx = docs.some(d => d.id === 'VcskxUBYgUTcYtKwIuUC');
        console.info('[KTR-DIAG] Admin collection snapshot:', diag);
        if (typeof window !== 'undefined') window.__KTR_DIAG__ = diag;
        onData(docs, diag);
      }, err => {
        diag.approvedError = `${err?.code || 'unknown'}: ${err?.message || err}`;
        console.error('[KTR-DIAG] Admin collection error:', diag, err);
        if (!cancelled && onError) onError(err, [], diag);
      });
      return;
    }

    const approvedMap = new Map();
    const mineMap = new Map();
    let approvedLoaded = false;
    let mineLoaded = false;
    let approvedError = null;
    let mineError = null;

    const buildDiag = () => {
      const approvedIds = Array.from(approvedMap.keys());
      return {
        uid: user.uid,
        isActiveAdmin: false,
        roleCheckError: roleCheckError ? `${roleCheckError.code}: ${roleCheckError.message}` : null,
        approvedReceived: approvedLoaded && !approvedError,
        approvedCount: approvedMap.size,
        approvedIds,
        includesVcskx: approvedMap.has('VcskxUBYgUTcYtKwIuUC'),
        mineReceived: mineLoaded && !mineError,
        mineCount: mineMap.size,
        approvedError: approvedError ? `${approvedError.code || 'unknown'}: ${approvedError.message || approvedError}` : null,
        mineError: mineError ? `${mineError.code || 'unknown'}: ${mineError.message || mineError}` : null
      };
    };

    const emit = () => {
      if (cancelled) return;
      const merged = Array.from(new Map([...approvedMap, ...mineMap]).values());
      const diag = buildDiag();
      if (typeof window !== 'undefined') window.__KTR_DIAG__ = diag;
      console.info('[KTR-DIAG] subscribeContributedLocations:', diag);

      const activeError = approvedError || mineError;
      if (activeError) {
        if (onError) onError(activeError, merged, diag);
        return;
      }
      if (!approvedLoaded && !mineLoaded) return;
      onData(merged, diag);
    };

    const unsubApproved = onSnapshot(query(col, where('status', '==', 'approved')), snap => {
      approvedError = null;
      approvedLoaded = true;
      approvedMap.clear();
      snap.docs.forEach(d => approvedMap.set(d.id, { id: d.id, ...d.data() }));
      console.info('[KTR-DIAG] approved query snap:', {
        uid: user.uid,
        size: snap.size,
        ids: snap.docs.map(d => d.id),
        statuses: snap.docs.map(d => ({ id: d.id, status: JSON.stringify(d.data()?.status) }))
      });
      emit();
    }, err => {
      approvedLoaded = true;
      approvedError = err;
      console.error('[KTR-DIAG] approved query ERROR:', err?.code, err?.message, err);
      emit();
    });

    const unsubMine = onSnapshot(query(col, where('uid', '==', user.uid)), snap => {
      mineError = null;
      mineLoaded = true;
      mineMap.clear();
      snap.docs.forEach(d => mineMap.set(d.id, { id: d.id, ...d.data() }));
      console.info('[KTR-DIAG] mine query snap:', { uid: user.uid, size: snap.size, ids: snap.docs.map(d => d.id) });
      emit();
    }, err => {
      mineLoaded = true;
      mineError = err;
      console.error('[KTR-DIAG] mine query ERROR:', err?.code, err?.message, err);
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

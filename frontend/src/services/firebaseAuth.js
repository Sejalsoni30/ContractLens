import { getApps, initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInAnonymously } from 'firebase/auth';

const firebaseWebConfig = {
  apiKey: (import.meta.env.VITE_FIREBASE_API_KEY || '').trim(),
  authDomain: (import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '').trim(),
  projectId: (import.meta.env.VITE_FIREBASE_PROJECT_ID || '').trim(),
  storageBucket: (import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '').trim(),
  messagingSenderId: (import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '').trim(),
  appId: (import.meta.env.VITE_FIREBASE_APP_ID || '').trim(),
};

export function isFirebaseClientConfigured() {
  return Boolean(
    firebaseWebConfig.apiKey && firebaseWebConfig.authDomain && firebaseWebConfig.projectId
  );
}

let cachedAuth = null;
let pendingSignIn = null;

function getFirebaseAuthInstance() {
  if (!isFirebaseClientConfigured()) return null;
  if (cachedAuth) return cachedAuth;

  const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseWebConfig);
  cachedAuth = getAuth(app);
  return cachedAuth;
}

export async function ensureAnonymousUser() {
  const auth = getFirebaseAuthInstance();
  if (!auth) {
    return { status: 'unconfigured', user: null };
  }

  if (auth.currentUser) {
    return { status: 'signed_in', user: auth.currentUser };
  }

  if (!pendingSignIn) {
    pendingSignIn = signInAnonymously(auth)
      .then((cred) => ({ status: 'signed_in', user: cred.user }))
      .finally(() => {
        pendingSignIn = null;
      });
  }

  return pendingSignIn;
}

export async function getCurrentIdToken(forceRefresh = false) {
  const auth = getFirebaseAuthInstance();
  if (!auth) return null;

  try {
    if (!auth.currentUser) {
      await ensureAnonymousUser();
    }
    if (!auth.currentUser) return null;
    return await auth.currentUser.getIdToken(forceRefresh);
  } catch {
    return null;
  }
}

export function subscribeToAuthState(callback) {
  const auth = getFirebaseAuthInstance();
  if (!auth) {
    callback({ status: 'unconfigured', uid: null, error: null });
    return () => {};
  }

  callback({ status: 'signing_in', uid: auth.currentUser?.uid || null, error: null });

  const unsubscribe = onAuthStateChanged(
    auth,
    (user) => {
      if (user) {
        callback({ status: 'signed_in', uid: user.uid, error: null });
      } else {
        ensureAnonymousUser().catch((err) => {
          callback({
            status: 'error',
            uid: null,
            error: err?.message || 'Anonymous Firebase sign-in failed.',
          });
        });
      }
    },
    (err) => {
      callback({
        status: 'error',
        uid: null,
        error: err?.message || 'Firebase Auth listener error.',
      });
    }
  );

  return unsubscribe;
}

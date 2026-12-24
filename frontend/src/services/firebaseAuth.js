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
let fatalAuthError = null;

function formatFirebaseAuthError(err) {
  const code = err?.code || '';
  if (code === 'auth/configuration-not-found') {
    return 'Firebase Authentication has not been initialized for this project yet. Open Firebase Console → Authentication → click "Get started" → enable Anonymous sign-in.';
  }
  if (code === 'auth/admin-restricted-operation' || code === 'auth/operation-not-allowed') {
    return 'Firebase Anonymous Authentication is disabled. Enable Anonymous sign-in in Firebase Console → Authentication → Sign-in method.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'This deployment domain is not authorized in Firebase Console → Authentication → Settings → Authorized domains.';
  }
  return err?.message || 'Anonymous Firebase sign-in failed.';
}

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
    return { status: 'unconfigured', user: null, error: null };
  }

  if (auth.currentUser) {
    return { status: 'signed_in', user: auth.currentUser, error: null };
  }

  if (fatalAuthError) {
    return { status: 'error', user: null, error: fatalAuthError };
  }

  if (!pendingSignIn) {
    pendingSignIn = signInAnonymously(auth)
      .then((cred) => ({ status: 'signed_in', user: cred.user, error: null }))
      .catch((err) => {
        const formatted = formatFirebaseAuthError(err);
        const code = err?.code || '';
        if (
          code === 'auth/configuration-not-found' ||
          code === 'auth/admin-restricted-operation' ||
          code === 'auth/operation-not-allowed' ||
          code === 'auth/unauthorized-domain' ||
          code === 'auth/invalid-api-key'
        ) {
          fatalAuthError = formatted;
        }
        return { status: 'error', user: null, error: formatted };
      })
      .finally(() => {
        pendingSignIn = null;
      });
  }

  return pendingSignIn;
}

export async function getCurrentIdToken(forceRefresh = false) {
  const auth = getFirebaseAuthInstance();
  if (!auth || fatalAuthError) return null;

  try {
    if (!auth.currentUser) {
      const res = await ensureAnonymousUser();
      if (res.status !== 'signed_in') return null;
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
        fatalAuthError = null;
        callback({ status: 'signed_in', uid: user.uid, error: null });
      } else {
        ensureAnonymousUser().then((res) => {
          if (res.status === 'error') {
            callback({ status: 'error', uid: null, error: res.error });
          }
        });
      }
    },
    (err) => {
      callback({
        status: 'error',
        uid: null,
        error: formatFirebaseAuthError(err),
      });
    }
  );

  return unsubscribe;
}

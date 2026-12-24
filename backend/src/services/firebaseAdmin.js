import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { config } from '../config/env.js';

let cachedApp = null;
let initError = null;
let initAttempted = false;

function resolveServiceAccount() {
  const { projectId, clientEmail, privateKey, serviceAccountJson } = config.firebase;

  if (serviceAccountJson) {
    try {
      const parsed = JSON.parse(serviceAccountJson);
      if (parsed.private_key && typeof parsed.private_key === 'string') {
        parsed.private_key = parsed.private_key.replace(/\\n/g, '\n');
      }
      return parsed;
    } catch {
      throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON is not valid JSON.');
    }
  }

  if (projectId && clientEmail && privateKey) {
    return {
      projectId,
      clientEmail,
      privateKey,
    };
  }

  return null;
}

export function isFirebaseConfigured() {
  const { projectId, clientEmail, privateKey, serviceAccountJson } = config.firebase;
  return Boolean(serviceAccountJson || (projectId && clientEmail && privateKey));
}

export function getFirebaseApp() {
  if (cachedApp) return cachedApp;
  if (initAttempted && initError) return null;

  initAttempted = true;
  if (!isFirebaseConfigured()) {
    initError = 'Firebase Admin credentials are not configured in backend environment variables.';
    return null;
  }

  try {
    const serviceAccount = resolveServiceAccount();
    if (!serviceAccount) {
      initError = 'Incomplete Firebase Admin credentials.';
      return null;
    }

    cachedApp =
      getApps().length > 0
        ? getApps()[0]
        : initializeApp({
            credential: cert(serviceAccount),
          });
    initError = null;
    return cachedApp;
  } catch (err) {
    initError = err?.message || 'Failed to initialize Firebase Admin SDK.';
    console.error('[ContractLens Firebase Admin Init Error]', initError);
    return null;
  }
}

export function getFirebaseStatus() {
  const configured = isFirebaseConfigured();
  if (!configured) {
    return {
      configured: false,
      available: false,
      reason: 'Firebase Admin credentials are not configured.',
    };
  }
  const app = getFirebaseApp();
  if (!app) {
    return {
      configured: true,
      available: false,
      reason: initError || 'Firebase Admin SDK is unavailable.',
    };
  }
  return {
    configured: true,
    available: true,
  };
}

export function getFirestoreClient() {
  const app = getFirebaseApp();
  return app ? getFirestore(app) : null;
}

export function getAuthClient() {
  const app = getFirebaseApp();
  return app ? getAuth(app) : null;
}

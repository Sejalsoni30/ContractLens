import { AppError } from '../middleware/errorHandler.js';
import { getAuthClient, getFirebaseStatus } from '../services/firebaseAdmin.js';

function extractBearerToken(req) {
  const header = req.headers?.authorization || '';
  if (typeof header !== 'string') return '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : '';
}

export function createAuthMiddleware({ verifyTokenFn } = {}) {
  const verifyIdToken = async (token) => {
    if (verifyTokenFn) {
      return verifyTokenFn(token);
    }
    const status = getFirebaseStatus();
    if (!status.available) {
      throw new AppError(
        status.configured
          ? `Firebase authentication is temporarily unavailable: ${status.reason}`
          : 'Firebase Auth & Firestore are not configured on the backend.',
        503,
        status.configured ? 'FIREBASE_UNAVAILABLE' : 'FIRESTORE_NOT_CONFIGURED'
      );
    }
    const authClient = getAuthClient();
    return authClient.verifyIdToken(token);
  };

  const requireAuth = async (req, _res, next) => {
    try {
      const token = extractBearerToken(req);
      if (!verifyTokenFn) {
        const status = getFirebaseStatus();
        if (!status.available) {
          throw new AppError(
            status.configured
              ? `Firebase is temporarily unavailable: ${status.reason}`
              : 'Firebase Firestore is not configured on the backend. Add Firebase Admin credentials to backend/.env to enable personal history.',
            503,
            status.configured ? 'FIRESTORE_UNAVAILABLE' : 'FIRESTORE_NOT_CONFIGURED'
          );
        }
      }

      if (!token) {
        throw new AppError(
          'Authentication required. Sign in anonymously via Firebase Auth to access your saved analyses.',
          401,
          'AUTH_REQUIRED'
        );
      }

      let decoded;
      try {
        decoded = await verifyIdToken(token);
      } catch (err) {
        if (err instanceof AppError) throw err;
        throw new AppError(
          'Invalid or expired Firebase ID token. Refresh your anonymous session and try again.',
          401,
          'INVALID_AUTH_TOKEN'
        );
      }

      if (!decoded?.uid) {
        throw new AppError('Verified token did not contain a valid user UID.', 401, 'INVALID_AUTH_TOKEN');
      }

      req.user = {
        uid: decoded.uid,
        isAnonymous: decoded.firebase?.sign_in_provider === 'anonymous',
        provider: decoded.firebase?.sign_in_provider || 'firebase',
      };
      return next();
    } catch (err) {
      return next(err);
    }
  };

  const optionalAuth = async (req, _res, next) => {
    try {
      const token = extractBearerToken(req);
      if (!token) {
        req.user = null;
        return next();
      }

      if (!verifyTokenFn) {
        const status = getFirebaseStatus();
        if (!status.available) {
          req.user = null;
          return next();
        }
      }

      try {
        const decoded = await verifyIdToken(token);
        req.user = decoded?.uid
          ? {
              uid: decoded.uid,
              isAnonymous: decoded.firebase?.sign_in_provider === 'anonymous',
              provider: decoded.firebase?.sign_in_provider || 'firebase',
            }
          : null;
      } catch {
        throw new AppError(
          'Invalid or expired Firebase ID token provided in Authorization header.',
          401,
          'INVALID_AUTH_TOKEN'
        );
      }
      return next();
    } catch (err) {
      return next(err);
    }
  };

  return { requireAuth, optionalAuth };
}

export const { requireAuth, optionalAuth } = createAuthMiddleware();

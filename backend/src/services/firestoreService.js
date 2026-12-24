import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { config } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';

let cachedDb = null;
let initError = null;
let initializedAttempted = false;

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

function getDb() {
  if (cachedDb) return cachedDb;
  if (initializedAttempted && initError) {
    return null;
  }

  initializedAttempted = true;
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

    const app =
      getApps().length > 0
        ? getApps()[0]
        : initializeApp({
            credential: cert(serviceAccount),
          });

    cachedDb = getFirestore(app);
    initError = null;
    return cachedDb;
  } catch (err) {
    initError = err?.message || 'Failed to initialize Firebase Admin SDK.';
    console.error('[ContractLens Firestore Init Error]', initError);
    return null;
  }
}

export function getFirestoreStatus() {
  const configured = isFirebaseConfigured();
  if (!configured) {
    return {
      configured: false,
      available: false,
      reason: 'Firebase Admin credentials are not configured.',
    };
  }
  const db = getDb();
  if (!db) {
    return {
      configured: true,
      available: false,
      reason: initError || 'Firestore client is unavailable.',
    };
  }
  return {
    configured: true,
    available: true,
  };
}

function requireDb() {
  const status = getFirestoreStatus();
  if (!status.available) {
    throw new AppError(
      status.configured
        ? `Firestore is temporarily unavailable: ${status.reason}`
        : 'Firebase Firestore is not configured on the backend. Add Firebase Admin credentials to backend/.env to enable persistent history.',
      503,
      status.configured ? 'FIRESTORE_UNAVAILABLE' : 'FIRESTORE_NOT_CONFIGURED'
    );
  }
  return getDb();
}

function serializeTimestamp(ts) {
  if (!ts) return new Date().toISOString();
  if (typeof ts.toDate === 'function') {
    return ts.toDate().toISOString();
  }
  if (ts instanceof Date) {
    return ts.toISOString();
  }
  return String(ts);
}

function buildSafeTitle(providedTitle, analysis) {
  if (providedTitle && providedTitle.trim()) {
    return providedTitle.trim().slice(0, 140);
  }
  return `${analysis.document_type || 'Contract'} Analysis`.slice(0, 140);
}

export async function saveAnalysisRecord({
  title,
  sourceType,
  contractText,
  analysis,
  meta,
}) {
  const db = requireDb();
  const collectionRef = db.collection(config.firebase.collection);

  const safeTitle = buildSafeTitle(title, analysis);
  const docData = {
    title: safeTitle,
    sourceType: sourceType || 'paste',
    documentType: analysis.document_type,
    overallRiskScore: analysis.overall_risk_score,
    riskVerdict: analysis.risk_verdict,
    redFlagCounts: {
      high: analysis.red_flags.filter((f) => f.severity === 'High').length,
      medium: analysis.red_flags.filter((f) => f.severity === 'Medium').length,
      low: analysis.red_flags.filter((f) => f.severity === 'Low').length,
      total: analysis.red_flags.length,
    },
    keyFactsCount: analysis.key_facts.length,
    citationsCount: analysis.citations.length,
    contractText,
    analysis,
    meta: meta || {},
    createdAt: FieldValue.serverTimestamp(),
    createdAtIso: new Date().toISOString(),
  };

  const docRef = await collectionRef.add(docData);

  return {
    id: docRef.id,
    title: safeTitle,
    sourceType: docData.sourceType,
    documentType: docData.documentType,
    overallRiskScore: docData.overallRiskScore,
    riskVerdict: docData.riskVerdict,
    createdAt: docData.createdAtIso,
  };
}

export async function listAnalysisRecords(limit = 30) {
  const db = requireDb();
  const collectionRef = db.collection(config.firebase.collection);
  const snapshot = await collectionRef
    .orderBy('createdAt', 'desc')
    .limit(Math.min(Math.max(1, limit), 100))
    .get();

  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      title: data.title || data.documentType || 'Contract Analysis',
      sourceType: data.sourceType || 'paste',
      documentType: data.documentType || data.analysis?.document_type || 'Unknown Contract',
      overallRiskScore: data.overallRiskScore ?? data.analysis?.overall_risk_score ?? 0,
      riskVerdict: data.riskVerdict || data.analysis?.risk_verdict || 'Review Carefully',
      redFlagCounts: data.redFlagCounts || {
        high: 0,
        medium: 0,
        low: 0,
        total: 0,
      },
      keyFactsCount: data.keyFactsCount ?? data.analysis?.key_facts?.length ?? 0,
      citationsCount: data.citationsCount ?? data.analysis?.citations?.length ?? 0,
      responseTimeMs: data.meta?.responseTimeMs ?? null,
      createdAt: data.createdAt ? serializeTimestamp(data.createdAt) : data.createdAtIso || new Date().toISOString(),
    };
  });
}

export async function getAnalysisRecordById(id) {
  if (!id || !id.trim()) {
    throw new AppError('Analysis ID is required.', 400, 'INVALID_ID');
  }
  const db = requireDb();
  const docSnap = await db.collection(config.firebase.collection).doc(id.trim()).get();

  if (!docSnap.exists) {
    throw new AppError('Saved contract analysis not found.', 404, 'ANALYSIS_NOT_FOUND');
  }

  const data = docSnap.data();
  return {
    id: docSnap.id,
    title: data.title || data.documentType || 'Contract Analysis',
    sourceType: data.sourceType || 'paste',
    contractText: data.contractText || '',
    analysis: data.analysis,
    meta: data.meta || {},
    createdAt: data.createdAt ? serializeTimestamp(data.createdAt) : data.createdAtIso || new Date().toISOString(),
  };
}

export async function deleteAnalysisRecordById(id) {
  if (!id || !id.trim()) {
    throw new AppError('Analysis ID is required.', 400, 'INVALID_ID');
  }
  const db = requireDb();
  const docRef = db.collection(config.firebase.collection).doc(id.trim());
  const docSnap = await docRef.get();

  if (!docSnap.exists) {
    throw new AppError('Saved contract analysis not found.', 404, 'ANALYSIS_NOT_FOUND');
  }

  await docRef.delete();
  return { deleted: true, id: docSnap.id };
}

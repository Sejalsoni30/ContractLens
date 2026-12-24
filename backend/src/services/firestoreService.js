import { FieldValue } from 'firebase-admin/firestore';
import { config } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';
import { getFirebaseStatus, getFirestoreClient, isFirebaseConfigured } from './firebaseAdmin.js';

export { isFirebaseConfigured };

export function getFirestoreStatus() {
  return getFirebaseStatus();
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

export function createFirestoreService({ getDb, getStatus } = {}) {
  const resolveStatus = () => (getStatus ? getStatus() : getFirebaseStatus());
  const requireDb = () => {
    const status = resolveStatus();
    if (!status.available) {
      throw new AppError(
        status.configured
          ? `Firestore is temporarily unavailable: ${status.reason}`
          : 'Firebase Firestore is not configured on the backend. Add Firebase Admin credentials to backend/.env to enable persistent history.',
        503,
        status.configured ? 'FIRESTORE_UNAVAILABLE' : 'FIRESTORE_NOT_CONFIGURED'
      );
    }
    return getDb ? getDb() : getFirestoreClient();
  };

  async function saveAnalysisRecord({
    ownerUid,
    title,
    sourceType,
    contractText,
    analysis,
    meta,
  }) {
    if (!ownerUid || typeof ownerUid !== 'string' || !ownerUid.trim()) {
      throw new AppError('Authenticated user ID is required to save an analysis.', 401, 'AUTH_REQUIRED');
    }

    const db = requireDb();
    const collectionRef = db.collection(config.firebase.collection);

    const safeTitle = buildSafeTitle(title, analysis);
    const createdAtIso = new Date().toISOString();
    const docData = {
      ownerUid: ownerUid.trim(),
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
      createdAt: getDb ? createdAtIso : FieldValue.serverTimestamp(),
      createdAtIso,
    };

    const docRef = await collectionRef.add(docData);

    return {
      id: docRef.id,
      ownerUid: docData.ownerUid,
      title: safeTitle,
      sourceType: docData.sourceType,
      documentType: docData.documentType,
      overallRiskScore: docData.overallRiskScore,
      riskVerdict: docData.riskVerdict,
      createdAt: createdAtIso,
    };
  }

  async function listAnalysisRecords({ ownerUid, limit = 30 }) {
    if (!ownerUid || typeof ownerUid !== 'string' || !ownerUid.trim()) {
      throw new AppError('Authenticated user ID is required to view saved history.', 401, 'AUTH_REQUIRED');
    }

    const db = requireDb();
    const collectionRef = db.collection(config.firebase.collection);
    const snapshot = await collectionRef.where('ownerUid', '==', ownerUid.trim()).get();

    const cappedLimit = Math.min(Math.max(1, limit), 100);

    // Explicitly hide legacy/ownerless records and sort descending by createdAt in Node
    // so fresh Firestore projects work without requiring manual composite indexes.
    const items = snapshot.docs
      .filter((doc) => {
        const data = doc.data();
        return typeof data?.ownerUid === 'string' && data.ownerUid === ownerUid.trim();
      })
      .map((doc) => {
        const data = doc.data();
        const createdAt = data.createdAt
          ? serializeTimestamp(data.createdAt)
          : data.createdAtIso || new Date(0).toISOString();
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
          createdAt,
        };
      })
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
      .slice(0, cappedLimit);

    return items;
  }

  async function getAnalysisRecordById(id, ownerUid) {
    if (!ownerUid || typeof ownerUid !== 'string' || !ownerUid.trim()) {
      throw new AppError('Authentication required.', 401, 'AUTH_REQUIRED');
    }
    if (!id || !id.trim()) {
      throw new AppError('Analysis ID is required.', 400, 'INVALID_ID');
    }

    const db = requireDb();
    const docSnap = await db.collection(config.firebase.collection).doc(id.trim()).get();

    if (!docSnap.exists) {
      throw new AppError('Saved contract analysis not found.', 404, 'ANALYSIS_NOT_FOUND');
    }

    const data = docSnap.data();
    // Hide legacy ownerless records completely
    if (!data?.ownerUid || typeof data.ownerUid !== 'string') {
      throw new AppError('Saved contract analysis not found.', 404, 'ANALYSIS_NOT_FOUND');
    }
    if (data.ownerUid !== ownerUid.trim()) {
      throw new AppError('You do not have permission to access this analysis.', 403, 'FORBIDDEN');
    }

    return {
      id: docSnap.id,
      title: data.title || data.documentType || 'Contract Analysis',
      sourceType: data.sourceType || 'paste',
      contractText: data.contractText || '',
      analysis: data.analysis,
      meta: data.meta || {},
      createdAt: data.createdAt
        ? serializeTimestamp(data.createdAt)
        : data.createdAtIso || new Date().toISOString(),
    };
  }

  async function deleteAnalysisRecordById(id, ownerUid) {
    if (!ownerUid || typeof ownerUid !== 'string' || !ownerUid.trim()) {
      throw new AppError('Authentication required.', 401, 'AUTH_REQUIRED');
    }
    if (!id || !id.trim()) {
      throw new AppError('Analysis ID is required.', 400, 'INVALID_ID');
    }

    const db = requireDb();
    const docRef = db.collection(config.firebase.collection).doc(id.trim());
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      throw new AppError('Saved contract analysis not found.', 404, 'ANALYSIS_NOT_FOUND');
    }

    const data = docSnap.data();
    // Hide legacy ownerless records completely
    if (!data?.ownerUid || typeof data.ownerUid !== 'string') {
      throw new AppError('Saved contract analysis not found.', 404, 'ANALYSIS_NOT_FOUND');
    }
    if (data.ownerUid !== ownerUid.trim()) {
      throw new AppError('You do not have permission to delete this analysis.', 403, 'FORBIDDEN');
    }

    await docRef.delete();
    return { deleted: true, id: docSnap.id };
  }

  return {
    saveAnalysisRecord,
    listAnalysisRecords,
    getAnalysisRecordById,
    deleteAnalysisRecordById,
  };
}

const defaultService = createFirestoreService();

export const saveAnalysisRecord = defaultService.saveAnalysisRecord;
export const listAnalysisRecords = defaultService.listAnalysisRecords;
export const getAnalysisRecordById = defaultService.getAnalysisRecordById;
export const deleteAnalysisRecordById = defaultService.deleteAnalysisRecordById;

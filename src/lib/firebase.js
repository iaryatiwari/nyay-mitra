import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signOut,
  onAuthStateChanged,
  RecaptchaVerifier,
  signInWithPhoneNumber,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  updateDoc,
  addDoc,
  deleteDoc,
  collection,
  query,
  where,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

export const isFirebaseConfigured = Boolean(
  firebaseConfig?.apiKey &&
    firebaseConfig?.projectId &&
    firebaseConfig?.appId &&
    !String(firebaseConfig.apiKey).startsWith('ADD_YOUR_') &&
    !String(firebaseConfig.projectId).startsWith('ADD_YOUR_')
);

const app = isFirebaseConfigured ? initializeApp(firebaseConfig) : null;
export const db =
  app && firebaseConfig.firestoreDatabaseId
    ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
    : app
    ? getFirestore(app)
    : null;
export const auth = app ? getAuth(app) : null;

export const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
};

export function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid || null,
      email: auth?.currentUser?.email || null,
      phoneNumber: auth?.currentUser?.phoneNumber || null,
      emailVerified: auth?.currentUser?.emailVerified ?? null,
      isAnonymous: auth?.currentUser?.isAnonymous ?? null,
      tenantId: auth?.currentUser?.tenantId || null,
      providerInfo:
        auth?.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
          phoneNumber: provider.phoneNumber,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  if (!db) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

// Phone OTP Authentication Helpers
export function normalizePhoneNumber(rawNumber) {
  let cleaned = String(rawNumber || '').trim();
  if (cleaned.startsWith('+')) {
    return cleaned;
  }
  const digits = cleaned.replace(/\D/g, '');
  if (digits.length === 10) {
    return `+91${digits}`;
  }
  if (digits.length > 10 && !cleaned.startsWith('+')) {
    return `+${digits}`;
  }
  return cleaned.startsWith('+91') ? cleaned : `+91${digits}`;
}

export function createPhoneRecaptcha(containerId = 'recaptcha-container') {
  if (!auth) {
    throw new Error('Firebase Auth is not initialized. Please configure Firebase keys.');
  }
  const container = document.getElementById(containerId);
  if (container) container.innerHTML = '';
  return new RecaptchaVerifier(auth, containerId, {
    size: 'invisible',
    callback: () => {},
    'expired-callback': () => {},
  });
}

export async function sendPhoneOtp(phoneNumber, recaptchaVerifier) {
  if (!auth) {
    throw new Error('Firebase Auth is not initialized.');
  }
  const formattedPhone = normalizePhoneNumber(phoneNumber);
  const confirmationResult = await signInWithPhoneNumber(auth, formattedPhone, recaptchaVerifier);
  return confirmationResult;
}

export async function verifyPhoneOtp(confirmationResult, otpCode) {
  if (!confirmationResult) {
    throw new Error('No active OTP verification session.');
  }
  const result = await confirmationResult.confirm(otpCode);
  return result.user;
}

export function logoutUser() {
  if (!auth) return Promise.resolve();
  return signOut(auth);
}

export function listenToAuthChanges(callback) {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

export async function ensureUserProfile(user, defaultDistrict = 'Khordha (Bhubaneswar)') {
  if (!user || !db) return null;
  const userRef = doc(db, 'users', user.uid);
  const path = `users/${user.uid}`;
  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      return { id: snap.id, ...snap.data() };
    }
    const phoneVal = user.phoneNumber || '';
    const newProfile = {
      uid: user.uid,
      displayName: (user.displayName || user.phoneNumber || 'Citizen User').slice(0, 100),
      email: (user.email || 'citizen@nyaymitra.in').slice(0, 160),
      preferredLanguage: 'en',
      district: defaultDistrict.slice(0, 80),
      phone: phoneVal.slice(0, 24),
      role: 'citizen',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(userRef, newProfile);
    const createdSnap = await getDoc(userRef);
    return { id: createdSnap.id, ...createdSnap.data() };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserProfile(uid, updates) {
  if (!db) return;
  const path = `users/${uid}`;
  const userRef = doc(db, 'users', uid);
  try {
    const payload = {
      displayName: String(updates.displayName || 'Citizen User').trim().slice(0, 100) || 'Citizen User',
      preferredLanguage: ['en', 'hi', 'or'].includes(updates.preferredLanguage) ? updates.preferredLanguage : 'en',
      district: String(updates.district || 'Khordha (Bhubaneswar)').trim().slice(0, 80),
      phone: String(updates.phone || '').trim().slice(0, 24),
      role: updates.role === 'volunteer' ? 'volunteer' : 'citizen',
      updatedAt: serverTimestamp(),
    };
    await updateDoc(userRef, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function addHistoryEntry(uid, item) {
  if (!db) return null;
  const path = `users/${uid}/history`;
  try {
    const cleanSections = Array.isArray(item.sections)
      ? item.sections.slice(0, 10).map((s) => String(s).slice(0, 120))
      : [];
    const payload = {
      uid,
      type: ['prediction', 'fir', 'notice', 'triage'].includes(item.type) ? item.type : 'prediction',
      title: String(item.title || 'Legal Activity').slice(0, 160),
      summary: String(item.summary || 'Saved activity record').slice(0, 1200),
      category: String(item.category || 'General').slice(0, 80),
      district: String(item.district || 'Khordha (Bhubaneswar)').slice(0, 80),
      referenceNumber: String(item.referenceNumber || `NM-${Date.now().toString().slice(-6)}`).slice(0, 64),
      urgency: ['critical', 'high', 'standard'].includes(item.urgency) ? item.urgency : 'standard',
      sections: cleanSections,
      detailsText: String(item.detailsText || '').slice(0, 5000),
      createdAt: serverTimestamp(),
    };
    const docRef = await addDoc(collection(db, 'users', uid, 'history'), payload);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeUserHistory(uid, onData, onErr) {
  if (!db) {
    onData([]);
    return () => {};
  }
  const path = `users/${uid}/history`;
  const q = query(
    collection(db, 'users', uid, 'history'),
    where('uid', '==', uid)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      items.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
      onData(items);
    },
    (error) => {
      if (onErr) onErr(error);
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function deleteHistoryEntry(uid, historyId) {
  if (!db) return;
  const path = `users/${uid}/history/${historyId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'history', historyId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveFirSubmission(uid, firData) {
  if (!db) return null;
  const path = 'firSubmissions';
  try {
    const payload = {
      uid,
      referenceNumber: String(firData.referenceNumber || `FIR-OD-${Date.now().toString().slice(-6)}`).slice(0, 64),
      complainantName: String(firData.complainantName || '').trim().slice(0, 120),
      complainantContact: String(firData.complainantContact || '').trim().slice(0, 80),
      district: String(firData.district || 'Khordha (Bhubaneswar)').trim().slice(0, 80),
      policeStation: String(firData.policeStation || '').trim().slice(0, 120),
      incidentDate: String(firData.incidentDate || '').trim().slice(0, 40),
      incidentPlace: String(firData.incidentPlace || '').trim().slice(0, 200),
      suspectDetails: String(firData.suspectDetails || 'Unknown / To be investigated').trim().slice(0, 400),
      offenceCategory: String(firData.offenceCategory || 'General Complaint').trim().slice(0, 80),
      narrative: String(firData.narrative || '').trim().slice(0, 4000),
      status: firData.status === 'submitted' ? 'submitted' : 'draft',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const docRef = await addDoc(collection(db, 'firSubmissions'), payload);
    return { id: docRef.id, ...payload };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeUserFirs(uid, onData) {
  if (!db) {
    onData([]);
    return () => {};
  }
  const path = 'firSubmissions';
  const q = query(
    collection(db, 'firSubmissions'),
    where('uid', '==', uid)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      items.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function saveCourtCase(uid, caseData) {
  if (!db) return null;
  const path = 'courtCases';
  try {
    const payload = {
      uid,
      caseNumber: String(caseData.caseNumber || `OD-LA-${Date.now().toString().slice(-5)}`).slice(0, 64),
      title: String(caseData.title || '').trim().slice(0, 160),
      district: String(caseData.district || 'Khordha (Bhubaneswar)').trim().slice(0, 80),
      courtHall: String(caseData.courtHall || 'Unassigned').slice(0, 80),
      caseCategory: String(caseData.caseCategory || 'Civil Legal Aid').trim().slice(0, 80),
      urgencyLevel: ['critical', 'high', 'standard'].includes(caseData.urgencyLevel) ? caseData.urgencyLevel : 'standard',
      vulnerableGroup: ['women', 'senior', 'custody', 'general'].includes(caseData.vulnerableGroup) ? caseData.vulnerableGroup : 'general',
      durationMinutes: Math.max(5, Math.min(180, parseInt(caseData.durationMinutes, 10) || 20)),
      scheduledSlot: String(caseData.scheduledSlot || 'Pending Triage').slice(0, 64),
      status: ['queued', 'scheduled', 'heard'].includes(caseData.status) ? caseData.status : 'queued',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const docRef = await addDoc(collection(db, 'courtCases'), payload);
    return { id: docRef.id, ...payload };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCourtCaseSchedule(caseId, updates) {
  if (!db) return;
  const path = `courtCases/${caseId}`;
  try {
    await updateDoc(doc(db, 'courtCases', caseId), {
      courtHall: String(updates.courtHall || '').slice(0, 80),
      scheduledSlot: String(updates.scheduledSlot || '').slice(0, 64),
      status: updates.status === 'heard' ? 'heard' : updates.status === 'scheduled' ? 'scheduled' : 'queued',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeUserCourtCases(uid, onData) {
  if (!db) {
    onData([]);
    return () => {};
  }
  const path = 'courtCases';
  const q = query(
    collection(db, 'courtCases'),
    where('uid', '==', uid)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      items.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

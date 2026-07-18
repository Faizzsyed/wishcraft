import { auth, db, firebaseConfigError } from './firebase';
import {
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  documentId,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  startAfter,
} from 'firebase/firestore';

export const ADMIN_PAGE_SIZE = 25;

export const requireFirebaseServices = () => {
  if (!auth || !db) {
    throw new Error(firebaseConfigError || 'Firebase is not configured.');
  }
};

export const subscribeToAdminAuthState = (callback) => {
  requireFirebaseServices();
  return onAuthStateChanged(auth, callback);
};

export const signInAdmin = async (email, password) => {
  requireFirebaseServices();
  return signInWithEmailAndPassword(auth, email, password);
};

export const signOutAdmin = async () => {
  requireFirebaseServices();
  return signOut(auth);
};

export const sendAdminPasswordReset = async (email) => {
  requireFirebaseServices();
  return sendPasswordResetEmail(auth, email);
};

export const getFriendlyAuthError = (error) => {
  switch (error?.code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/missing-password':
      return 'Please enter your password.';
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'The email or password is incorrect.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your connection and try again.';
    default:
      return 'Sign in failed. Please try again.';
  }
};

export const checkAdminAuthorization = async (user) => {
  requireFirebaseServices();

  if (!user || user.isAnonymous) {
    return { isAdmin: false, status: 'unauthenticated' };
  }

  const adminSnap = await getDoc(doc(db, 'admins', user.uid));
  const adminData = adminSnap.exists() ? adminSnap.data() : null;
  const isAdmin = adminData?.active === true;

  return {
    isAdmin,
    role: isAdmin ? adminData?.role || 'admin' : null,
    status: isAdmin ? 'authorized' : 'denied',
  };
};

const snapshotToLetters = (snapshot) => snapshot.docs.map((letterDoc) => ({
  id: letterDoc.id,
  ...letterDoc.data(),
}));

const fetchCreatedAtPage = async ({ cursor, pageSize }) => {
  const constraints = [orderBy('createdAt', 'desc')];
  if (cursor?.createdAtDoc) constraints.push(startAfter(cursor.createdAtDoc));
  constraints.push(limit(pageSize));

  const snapshot = await getDocs(query(collection(db, 'letters'), ...constraints));

  return {
    letters: snapshotToLetters(snapshot),
    lastDoc: snapshot.docs[snapshot.docs.length - 1] || cursor?.createdAtDoc || null,
    exhausted: snapshot.docs.length < pageSize,
  };
};

const fetchLegacyWithoutCreatedAt = async ({ cursor, needed }) => {
  if (needed <= 0) {
    return { letters: [], lastDoc: cursor?.legacyDoc || null, hasMore: true };
  }

  const constraints = [orderBy(documentId())];
  if (cursor?.legacyDoc) constraints.push(startAfter(cursor.legacyDoc));
  constraints.push(limit(Math.max(needed * 3, ADMIN_PAGE_SIZE)));

  const snapshot = await getDocs(query(collection(db, 'letters'), ...constraints));
  const legacyLetters = snapshotToLetters(snapshot).filter((letter) => !letter.createdAt).slice(0, needed);

  return {
    letters: legacyLetters,
    lastDoc: snapshot.docs[snapshot.docs.length - 1] || cursor?.legacyDoc || null,
    hasMore: snapshot.docs.length === Math.max(needed * 3, ADMIN_PAGE_SIZE),
  };
};

export const fetchLettersPage = async ({ cursor = null, pageSize = ADMIN_PAGE_SIZE } = {}) => {
  requireFirebaseServices();

  const createdAtPage = cursor?.createdAtExhausted
    ? { letters: [], lastDoc: cursor.createdAtDoc || null, exhausted: true }
    : await fetchCreatedAtPage({ cursor, pageSize });

  const remainingSlots = pageSize - createdAtPage.letters.length;
  const legacyPage = createdAtPage.exhausted
    ? await fetchLegacyWithoutCreatedAt({ cursor, needed: remainingSlots })
    : { letters: [], lastDoc: cursor?.legacyDoc || null, hasMore: true };

  const seenIds = new Set();
  const letters = [...createdAtPage.letters, ...legacyPage.letters].filter((letter) => {
    if (seenIds.has(letter.id)) return false;
    seenIds.add(letter.id);
    return true;
  });

  return {
    letters,
    cursor: {
      createdAtDoc: createdAtPage.lastDoc,
      createdAtExhausted: createdAtPage.exhausted,
      legacyDoc: legacyPage.lastDoc,
    },
    hasMore: !createdAtPage.exhausted || legacyPage.hasMore,
  };
};

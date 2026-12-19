import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from './config.js';

/** Akun Auth memakai email internal berbasis ID anggota; profil dan role berasal dari Firestore. */
export async function signInBEMAccount(accountId, password) {
  if (!isFirebaseConfigured || !auth || !db) throw new Error('Firebase belum dikonfigurasi.');
  const email = accountId === '__super_admin__'
    ? 'superadmin@bemstit.org'
    : `${String(accountId).toLowerCase()}@bemstit.org`;
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return loadBEMAuthProfile(credential.user.uid);
}

export async function loadBEMAuthProfile(uid) {
  if (!db) throw new Error('Firestore belum dikonfigurasi.');
  const profileSnap = await getDoc(doc(db, 'users', uid));
  if (!profileSnap.exists()) {
    await signOut(auth);
    throw new Error('Profil akun belum tersedia di Firestore. Hubungi administrator untuk menyiapkan akun.');
  }
  return { ...profileSnap.data(), uid };
}

export function signOutBEMAccount() {
  return auth ? signOut(auth) : Promise.resolve();
}

export function observeAuthState(callback) {
  return auth ? onAuthStateChanged(auth, callback) : () => {};
}

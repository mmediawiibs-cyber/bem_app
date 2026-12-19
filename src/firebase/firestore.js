import { collection, doc, getDoc, getDocs, onSnapshot, setDoc, deleteDoc, query, where, orderBy, writeBatch } from 'firebase/firestore';
import { db, isFirebaseConfigured } from './config.js';

function requireDb() {
  if (!isFirebaseConfigured || !db) throw new Error('Firebase Firestore belum dikonfigurasi.');
  return db;
}

export async function getDocument(collectionName, id) {
  const snap = await getDoc(doc(requireDb(), collectionName, id));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function listDocuments(collectionName) {
  const snap = await getDocs(collection(requireDb(), collectionName));
  return snap.docs.map(item => ({ id: item.id, ...item.data() }));
}

export function subscribeDocuments(collectionName, callback, onError = console.error) {
  return onSnapshot(collection(requireDb(), collectionName), snap => {
    callback(snap.docs.map(item => ({ id: item.id, ...item.data() })));
  }, onError);
}

export async function saveDocument(collectionName, id, data) {
  await setDoc(doc(requireDb(), collectionName, id), data, { merge: true });
}

export async function removeDocument(collectionName, id) {
  await deleteDoc(doc(requireDb(), collectionName, id));
}

export async function replaceCollection(collectionName, items) {
  const database = requireDb();
  if (items.length > 450) throw new Error('Batch terlalu besar; pecah sinkronisasi menjadi beberapa batch.');
  const current = await getDocs(collection(database, collectionName));
  const byId = new Map(items.map(item => [String(item.id), item]));
  const batch = writeBatch(database);
  current.docs.forEach(snapshot => { if (!byId.has(snapshot.id)) batch.delete(snapshot.ref); });
  byId.forEach((item, id) => {
    const { id: ignoredId, ...payload } = item;
    batch.set(doc(database, collectionName, id), payload, { merge: true });
  });
  await batch.commit();
}

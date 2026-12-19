import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage, isFirebaseConfigured } from './config.js';

export async function uploadBEMFile(file, folder = 'uploads') {
  if (!isFirebaseConfigured || !storage) throw new Error('Firebase Storage belum dikonfigurasi.');
  if (!(file instanceof File)) throw new Error('Berkas tidak valid.');
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const path = `${folder}/${Date.now()}-${safeName}`;
  const fileRef = ref(storage, path);
  await uploadBytes(fileRef, file, { contentType: file.type || 'application/octet-stream' });
  return { path, url: await getDownloadURL(fileRef), name: file.name, size: file.size, contentType: file.type };
}

export async function deleteBEMFile(path) {
  if (!storage) return;
  await deleteObject(ref(storage, path));
}

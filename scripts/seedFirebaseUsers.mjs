import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import admin from 'firebase-admin';
import { INITIAL_ANGGOTA, INITIAL_UNITS } from '../src/data/initialData.js';

const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
const projectId = process.env.FIREBASE_PROJECT_ID;
const memberPassword = process.env.MEMBER_INITIAL_PASSWORD;
const superAdminPassword = process.env.SUPER_ADMIN_INITIAL_PASSWORD;

if (!serviceAccountPath || !projectId || !memberPassword || !superAdminPassword) {
  console.error('Isi FIREBASE_SERVICE_ACCOUNT_PATH, FIREBASE_PROJECT_ID, MEMBER_INITIAL_PASSWORD, dan SUPER_ADMIN_INITIAL_PASSWORD.');
  process.exit(1);
}
if (memberPassword.length < 6 || superAdminPassword.length < 6) {
  console.error('Password Firebase minimal 6 karakter. Gunakan password awal yang kuat.');
  process.exit(1);
}

const absoluteServiceAccountPath = path.resolve(serviceAccountPath);
const serviceAccount = JSON.parse(fs.readFileSync(absoluteServiceAccountPath, 'utf8'));
admin.initializeApp({ credential: admin.credential.cert(serviceAccount), projectId });
const auth = admin.auth();
const db = admin.firestore();

async function createOrGetUser(email, password, displayName) {
  try {
    return await auth.getUserByEmail(email);
  } catch (error) {
    if (error.code !== 'auth/user-not-found') throw error;
    return auth.createUser({ email, password, displayName, emailVerified: true, disabled: false });
  }
}

async function upsertProfile(userRecord, profile) {
  await db.collection('users').doc(userRecord.uid).set({
    ...profile,
    uid: userRecord.uid,
    email: userRecord.email,
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  }, { merge: true });
}

for (const member of INITIAL_ANGGOTA) {
  const email = `${member.id}@bemstit.org`;
  const user = await createOrGetUser(email, memberPassword, member.nama);
  await auth.setCustomUserClaims(user.uid, { role: member.role, unitId: member.unitId, isSuperAdmin: false });
  await upsertProfile(user, { ...member, isSuperAdmin: false });
  await db.collection('members').doc(member.id).set({ ...member, uid: user.uid }, { merge: true });
  console.log(`Akun anggota siap: ${email}`);
}

const superAdmin = await createOrGetUser('superadmin@bemstit.org', superAdminPassword, 'Super Admin');
await auth.setCustomUserClaims(superAdmin.uid, { role: 'super_admin', isSuperAdmin: true });
await upsertProfile(superAdmin, {
  id: 'super-admin', nama: 'Super Admin', unitId: null, jabatan: 'Super Admin',
  role: 'super_admin', isSuperAdmin: true, kasLunas: 0, totalBulan: 0,
  hadirRapat: 0, totalRapat: 0, penandatangan: true,
});
console.log('Akun Super Admin siap: superadmin@bemstit.org');

for (const unit of INITIAL_UNITS) {
  await db.collection('units').doc(unit.id).set(unit, { merge: true });
}
console.log(`Selesai. ${INITIAL_ANGGOTA.length} anggota, Super Admin, dan ${INITIAL_UNITS.length} unit disiapkan.`);
console.log('Catatan: script tidak mengganti password akun yang sudah ada. Reset password dilakukan melalui Firebase Console.');

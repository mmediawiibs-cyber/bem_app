# Manajemen BEM STIT Al Wafi Bogor

Aplikasi React + Vite untuk pengelolaan organisasi BEM STIT.

## Teknologi

- React 18 + Vite
- Tailwind CSS 3
- Lucide React
- Firebase Authentication (login sudah memakai Firebase ketika konfigurasi diisi), Cloud Firestore dan Firebase Storage helpers/rules disiapkan untuk aktivasi data
- GitHub untuk version control dan Vercel untuk deployment

## Menjalankan di VS Code

1. Pastikan Node.js versi LTS terpasang.
2. Buka folder proyek ini di VS Code.
3. Jalankan:

   ```bash
   npm install
   ```

   Perintah ini juga membuat `package-lock.json`; commit file tersebut bersama kode agar dependency terkunci.

4. Salin `.env.example` menjadi `.env.local`.
5. Isi konfigurasi Firebase dari Firebase Console.
6. Jalankan:

   ```bash
   npm run dev
   ```

7. Buka alamat localhost yang ditampilkan Vite.

## Konfigurasi Firebase

Buat Firebase project, aktifkan Authentication dengan Email/Password, buat Firestore Database, dan aktifkan Storage. Setelah itu, deploy rules dengan `firebase deploy --only firestore:rules,storage`. Setelah itu, deploy rules dengan `firebase deploy --only firestore:rules,storage`. Masukkan konfigurasi Web App Firebase ke `.env.local`:

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

### Menyiapkan akun Firebase awal

1. Instal dependency dengan `npm install` (termasuk `firebase-admin`).
2. Unduh service account JSON dari Firebase Console → Project settings → Service accounts. Simpan di folder privat yang tidak di-commit.
3. Salin `.env.seed.example` menjadi `.env.seed`, isi project ID, path service account, serta password awal anggota dan Super Admin. Simpan service account di folder `private/` (folder ini diabaikan Git).
4. Jalankan `npm run seed:firebase-users` untuk membuat akun anggota yang belum ada, profil Firestore, akun Super Admin, serta data unit. Script tidak mengganti password akun yang sudah ada.
5. Akun menggunakan email internal; anggota memakai password awal yang Anda tentukan di `MEMBER_INITIAL_PASSWORD`, Super Admin memakai `SUPER_ADMIN_INITIAL_PASSWORD`. Setelah login pertama, ganti password melalui Firebase Console atau alur reset password yang kelak ditambahkan.

Login produksi menggunakan email internal berbasis ID akun. Alias ini bukan alamat email pribadi yang menerima email reset password; administrator mengelola reset password melalui Firebase Console sampai alur pemulihan khusus disiapkan:

- Super Admin: `superadmin@bemstit.org`
- Anggota: `<id-anggota>@bemstit.org` (contoh `a-1@bemstit.org`)

Profil pengguna harus dibuat di koleksi Firestore `users` dengan document ID sama dengan Firebase Auth UID. Field minimal: `id`, `nama`, `unitId`, `jabatan`, `role`, `isSuperAdmin`. Role ditetapkan dari data Firestore, bukan dari pilihan di browser.

> Penting: Firebase belum terhubung ke project tertentu karena konfigurasi project belum diberikan. Login Firebase akan aktif setelah `.env.local` diisi dan akun awal disiapkan. Saat ini data kerja modul masih memakai localStorage browser; Firestore dan Storage helper/rules telah disiapkan, tetapi sinkronisasi seluruh data kerja serta upload bukti ke Storage masih merupakan tahap migrasi berikutnya. Jangan gunakan sebagai sistem multi-perangkat produksi sampai sinkronisasi tersebut selesai dan diuji.

## Data anggota

Data awal berisi 29 pengurus dan enam unit/divisi dari basis aplikasi sebelumnya. Data transaksi/proker dummy tetap kosong.

## Catatan status migrasi data

Pemisahan React menjadi halaman dan utilitas sudah dilakukan. Untuk sementara, data operasional modul masih memakai penyimpanan browser (localStorage) sesuai versi aplikasi sumber. Artinya, data antarperangkat belum tersinkron. Modul Firebase Auth, Firestore, dan Storage telah disiapkan, tetapi integrasi seluruh state bisnis dan pemindahan lampiran ke Storage harus dilanjutkan serta diuji sebelum peluncuran operasional.

## Build untuk Vercel

```bash
npm run build
```

Vercel settings:

- Framework Preset: Vite
- Build Command: `npm run build`
- Output Directory: `dist`

Tambahkan seluruh variabel `VITE_FIREBASE_*` pada Vercel Project Settings → Environment Variables.

## Mode demo lokal (opsional)

Untuk mencoba antarmuka sebelum Firebase disiapkan, isi `.env.local` dengan `VITE_ENABLE_DEMO_LOGIN=true`, lalu atur `VITE_DEMO_MEMBER_PASSWORD` dan `VITE_DEMO_SUPER_ADMIN_PASSWORD`. Nilai ini hanya dibaca di server development Vite; jangan menyetel mode demo atau password demo pada Vercel.

## GitHub

```bash
git init
git add .
git commit -m "Initial modular React Vite app"
git branch -M main
git remote add origin https://github.com/USERNAME/REPOSITORY.git
git push -u origin main
```

Jangan commit `.env.local`, service account JSON, atau private key.

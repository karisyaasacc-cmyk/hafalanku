# HafalanKu
`npm install`, `npm test`, `npm run dev`. Untuk menguji /api secara lokal gunakan `npx vercel dev`.

## Status
Ada (tahap 1, 2, sebagian 4): dashboard, mushaf (DEVELOPMENT DATA), mode hafalan, status ayat, setoran, progres surah dan juz, murajaah 1-2-4-7-14 hari.
Belum: ujian, tantangan juz, E-Sertifikat/QR, badge, target, bookmark, tafsir, transliterasi, nama surah Arab, maskot, onboarding, login/database (Supabase), offline.
Data disimpan di perangkat (localStorage).

## API Kemenag
Daftar di https://quran-api.lpmqkemenag.id/ , isi variabel di `.env.example` pada Vercel, lengkapi `buildUrl` dan `mapVerses` di `api/quran.ts`, lalu Redeploy.

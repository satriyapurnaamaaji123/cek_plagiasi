# Cek Asli (kerangka awal)

## Menjalankan
1. Pasang Node.js versi LTS. Ekstrak RAR, lalu buka folder `cek-asli` di Antigravity.
2. Buat proyek di supabase.com. Buka SQL Editor, jalankan isi `supabase/schema.sql`.
3. Salin `.env.example` menjadi `.env.local`, isi dengan URL dan key proyek Anda.
4. Di Supabase > Authentication > URL Configuration, tambahkan `http://localhost:3000`.
5. Terminal: `npm install`, lalu `npm run dev`. Buka http://localhost:3000.

## Menguji
Dokumen hanya dibandingkan dengan unggahan **pengguna lain**. Masuk dengan email A,
unggah dokumen; lalu masuk dengan email B dan unggah dokumen yang sama.
Hasilnya seharusnya mendekati 100%.

## Deploy
Unggah ke GitHub, impor di Vercel, isi ketiga environment variable, lalu tambahkan
alamat Vercel Anda di URL Configuration Supabase.

## Tahap berikutnya
- [ ] Riwayat dan hapus dokumen
- [ ] Sumber pembanding OpenAlex / CORE
- [ ] Kecualikan daftar pustaka dan kutipan
- [ ] Deteksi parafrasa (pgvector)
- [ ] Deteksi AI (`lib/ai-detect.ts`)
- [ ] Persetujuan penyimpanan data dan batas pemakaian

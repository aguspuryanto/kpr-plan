# KPR Freedom 8

PWA personal untuk memantau target dana pelunasan KPR. Aplikasi dirancang offline-first: data operasional disimpan di IndexedDB (Dexie.js). Supabase adalah fitur opsional untuk backup snapshot lintas perangkat.

## Fitur starter
- Dashboard target, progres, dan grafik tabungan.
- Transaksi: tabungan KPR, pemasukan, pengeluaran.
- Target bulanan.
- Freelance lead tracker.
- Property buyer tracker.
- Checklist aktivitas.
- Pengaturan target.
- Backup/restore JSON.
- PWA manifest + service worker dasar.
- Supabase magic-link auth dan backup/restore snapshot opsional.

## Prasyarat
- Node.js 20.9+ (disarankan LTS)
- npm
- Akun Supabase hanya jika ingin memakai cloud backup.

## Menjalankan lokal
```bash
npm install
cp .env.example .env.local
npm run dev
```
Buka http://localhost:3000.

Aplikasi bisa dipakai tanpa mengisi `.env.local`. Database dibuat di browser ketika pertama kali dibuka.

## Mengaktifkan Supabase
1. Buat project Supabase.
2. Buka SQL Editor dan jalankan `supabase/schema.sql`.
3. Salin Project URL dan anon/public key ke `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```
4. Restart server.
5. Di menu Pengaturan, kirim magic link ke email yang sudah diizinkan pada Supabase Auth.
6. Setelah login, gunakan Backup ke cloud untuk mengunggah snapshot atau Restore dari cloud pada perangkat baru.

**Penting:** starter cloud ini memakai satu snapshot JSON per pengguna dan tombol restore eksplisit. Ini bukan sinkronisasi real-time dua arah dan belum memiliki merge konflik per-record. Jangan mengandalkan cloud sebagai satu-satunya backup. Simpan backup JSON terpisah secara berkala. Untuk penggunaan multi-device intensif, implementasikan sync queue, tombstone, versioning, dan merge per record.

## PWA dan instalasi
- Jalankan melalui HTTPS pada deployment atau localhost.
- Buka URL dari Chrome Android, pilih menu `Install app` / `Add to Home screen`.
- Service worker menyimpan app shell dan aset GET same-origin yang berhasil diakses.
- Untuk iOS, gunakan Share > Add to Home Screen.
- Setelah perubahan versi aplikasi, service worker akan memperbarui cache saat aktivasi.

## Deploy ke Vercel
1. Push repository ke GitHub.
2. Import repository ke Vercel.
3. Tambahkan environment variables Supabase jika cloud dipakai.
4. Deploy.
5. Uji instalasi PWA, offline mode, backup, dan restore.

## Model data
- `transactions`: arus dana. Hanya transaksi `saving` yang dihitung ke progres dana pelunasan.
- `leads`: prospek freelance, bukan pendapatan sampai pembayaran diterima.
- `propertyLeads`: prospek pembeli, bukan hasil penjualan sampai transaksi selesai.
- `tasks`: aktivitas.
- `settings`: parameter target.

## Catatan finansial
Nilai awal target Rp51.824.000 berasal dari 16 × Rp3.239.000. Nilai ini belum tentu sama dengan angka pelunasan dipercepat dari bank. Perbarui target setelah menerima simulasi resmi bank. Dana darurat dan uang yang belum diterima tidak boleh dicatat sebagai tabungan KPR.

## Perintah
```bash
npm run dev
npm run typecheck
npm run build
```

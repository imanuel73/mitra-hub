# Catatan Keputusan Proyek MITRA HUB

Dokumen ini mencatat keputusan teknis agar sesi pengerjaan berikutnya tetap konsisten.
Perbarui setiap ada keputusan baru. Tulis tanggal di setiap perubahan.

Terakhir diperbarui: 25 Desember 2026

## 1. Ringkasan Proyek

- Aplikasi: MITRA HUB (platform kolaborasi dan integrasi kajian antar-OPD).
- Modul yang dikerjakan: Kurator dan Verifikator Dokumen (pengelola: Balitbang).
- Acuan utama: `docs/Spesifikasi_Modul_Kurator_Verifikator_MITRA_HUB.md`.
- Acuan visual: `docs/DESAIN.md` dan `docs/referensi/ui-referensi.jpg`.

## 2. Keputusan yang Sudah Diambil

| Hal | Keputusan | Tanggal |
|---|---|---|
| Urutan pengerjaan | Front end dulu, backend menyusul | 14 Des 2026 |
| Alat vibe coding | Freebuff (sebelumnya direncanakan Minimax M4) | 14 Des 2026 |
| Penyimpanan kode dan kontinuitas | GitHub, repo `mitra-hub` | 14 Des 2026 |
| Gaya UI | Gelap + aksen oranye + bagian krem, sesuai gambar referensi | 14 Des 2026 |
| Pendekatan desain | Buat prototipe visual dulu, baru dikodekan | 14 Des 2026 |
| Data selama pengembangan front end | Data mock di folder terpisah (`mocks/`), diakses lewat satu lapisan service | 14 Des 2026 |
| Stack front end | React 19 + Vite 6 + Tailwind CSS 4 + React Router 7 + Lucide React | 25 Des 2026 |
| Data mock | Data mock di localStorage dan IndexedDB, hanya untuk pengembangan | 25 Des 2026 |
| Kata sandi awal | Diatur lewat satu konstanta (`DEFAULT_PASSWORD_AWAL`) dan wajib diganti saat pertama masuk | 25 Des 2026 |
| Cek status usulan | Memakai kode acak dan nama pengusul | 25 Des 2026 |

## 3. Keputusan yang Belum Diambil

Isi bagian ini begitu sudah diputuskan, lalu pindahkan ke tabel di atas.

| Hal | Pilihan | Keputusan |
|---|---|---|
| Stack front end | React + Tailwind / Vue / Laravel Blade / ikuti proyek lama | _belum diputuskan_ |
| Visibilitas repo GitHub | Private (disarankan) / Public | _belum diputuskan_ |
| Font | Plus Jakarta Sans / Inter | _belum diputuskan_ |
| Mode tampilan | Terang saja / terang + gelap | _belum diputuskan_ |
| Stack backend dan database | Menunggu front end selesai | _belum diputuskan_ |

## 4. Struktur Folder Dokumen

```
mitra-hub/
└── docs/
    ├── Spesifikasi_Modul_Kurator_Verifikator_MITRA_HUB.md
    ├── DESAIN.md
    ├── KEPUTUSAN.md
    ├── referensi/
    │   └── ui-referensi.jpg
    └── prototipe/
```

## 5. Rencana Sesi Pengerjaan Front End

| Sesi | Isi | Status |
|---|---|---|
| 0 | Audit proyek (tanpa kode), tunggu persetujuan | Selesai |
| 1 | Setup tema (design tokens) + layout dan sidebar per peran | Selesai |
| 2 | Login + route guard | Selesai |
| 3 | Komponen bersama (DataTable, badge, modal, dropzone, dsb.) + halaman demo `/komponen` | Selesai |
| 4 | Data mock + lapisan service | Selesai |
| 5 | Form Unggah Kajian + Dokumen Saya (OPD) | Selesai |
| 6 | Daftar Dokumen Masuk + Detail Dokumen (Balitbang) | Selesai |
| 7 | Checklist verifikasi + catatan perbaikan + ajukan kembali | Selesai |
| 8 | Menunggu Persetujuan + publikasi | Selesai |
| 9 | Repository publik + pencarian | Selesai |
| 10 | Admin: kategori, OPD, pengguna, audit trail, statistik | Selesai |
| 10B | Riwayat aktivitas, laporan, dan pengaturan sistem | Selesai |
| Lanjutan | Perbaikan hasil uji | Selesai |
| Lanjutan | Menu Riwayat | Selesai |
| Lanjutan | Repository Dokumen admin | Selesai |
| Lanjutan | Keluarkan dari arsip | Selesai |
| Lanjutan | Menu Operator OPD dan Admin lanjutan | Selesai |
| Lanjutan | Fitur Usulan | Selesai |
| Lanjutan | Kata sandi | Selesai |
| Lanjutan | Unduh dan pratinjau | Selesai |
| Lanjutan | Notifikasi | Selesai |

Ubah kolom Status menjadi "Selesai" dan catat commit-nya setelah tiap sesi.

## 6. Aturan Kerja

1. Kerjakan satu sesi dalam satu waktu, jangan melompat ke sesi berikutnya.
2. Sebelum menulis kode, agen menyebutkan file yang akan dibuat atau diubah.
3. Setelah selesai, jalankan build/lint dan laporkan hasilnya apa adanya.
4. Commit kecil per sesi, di cabang kerja (mis. `feat/frontend-fondasi`).
5. Jangan menghapus fitur yang sudah berjalan.
6. Jangan menganggap dokumen yang diunggah otomatis terverifikasi.
7. OPD tidak boleh menyetujui dokumennya sendiri.
8. Kategori, sektor, dan status tidak di-hardcode di komponen.
9. Semua label, menu, dan pesan dalam Bahasa Indonesia.
10. Validasi hak akses di front end hanya untuk kenyamanan pengguna. Validasi sebenarnya dilakukan di backend.

## 7. Keamanan dan Privasi

- Freebuff memakai model yang didukung iklan. Jangan menempelkan data nyata OPD, dokumen internal, kata sandi, token, atau isi file `.env` ke prompt.
- Gunakan data mock selama pengembangan.
- Jangan commit file `.env`. Pastikan `.env` ada di `.gitignore`.
- Jangan simpan token GitHub di dalam proyek.
- Jika repo dibuat Public, pastikan hanya berisi dokumen dan kode tanpa data sensitif. Kembalikan ke Private bila kode mulai memuat konfigurasi server.

## 8. Perintah Git yang Sering Dipakai

```bash
git checkout -b feat/frontend-fondasi   # buat cabang kerja
git add .
git commit -m "Pesan singkat"           # simpan perubahan
git push                                # kirim ke GitHub
git restore .                           # batalkan perubahan yang belum di-commit
git reset --hard HEAD~1                 # batalkan commit terakhir (hati-hati)
```

## 9. Catatan Sesi

Tambahkan catatan singkat setiap selesai sesi: apa yang dikerjakan, masalah yang ditemui, dan rencana berikutnya.

- 14 Des 2026: Dokumen spesifikasi, panduan desain, dan catatan keputusan disusun. Repo GitHub disiapkan.
- 25 Des 2026: Pembaruan catatan keputusan. Sesi 0 sampai 10B dan pekerjaan lanjutan (perbaikan hasil uji, menu Riwayat, Repository Dokumen admin, keluarkan dari arsip, menu Operator OPD dan Admin lanjutan, fitur Usulan, kata sandi, unduh dan pratinjau, notifikasi) ditandai Selesai. Stack front end, data mock, kata sandi awal, dan cek status usulan ditetapkan. Bagian Daftar Kebutuhan Backend ditambahkan.

## 10. Daftar Kebutuhan Backend

- Autentikasi nyata dengan hash bcrypt/argon2 dan kata sandi sementara acak.
- Database sesuai bagian 11 spesifikasi (ditambah tabel usulan, tanggapan usulan, notifikasi, berkas).
- Penyimpanan file aman dengan unduhan terotorisasi.
- Validasi hak akses di server.
- Validasi file (ekstensi dan isi).
- Batas percobaan login dan cek status usulan.
- Audit trail di server.
- Notifikasi (dan email nanti).
- Backup.
- API pengganti setiap service di folder services/.

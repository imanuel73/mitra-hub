# Catatan Keputusan Proyek MITRA HUB

Dokumen ini mencatat keputusan teknis agar sesi pengerjaan berikutnya tetap konsisten.
Perbarui setiap ada keputusan baru. Tulis tanggal di setiap perubahan.

Terakhir diperbarui: 14 Desember 2026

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
| 5 | Form Unggah Kajian + Dokumen Saya (OPD) | Belum |
| 6 | Daftar Dokumen Masuk + Detail Dokumen (Balitbang) | Belum |
| 7 | Checklist verifikasi + catatan perbaikan + ajukan kembali | Belum |
| 8 | Menunggu Persetujuan + publikasi | Belum |
| 9 | Repository publik + pencarian | Belum |
| 10 | Admin: kategori, OPD, pengguna, audit trail, statistik | Belum |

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

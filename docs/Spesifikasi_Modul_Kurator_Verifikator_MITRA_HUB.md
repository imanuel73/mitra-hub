# SPESIFIKASI FITUR MITRA HUB

## Modul Kurator dan Verifikator Dokumen

**Nama aplikasi:** MITRA HUB\
**Modul:** Manajemen Kurasi dan Verifikasi Dokumen Kajian\
**Pengelola utama:** Balitbang\
**Pengguna:** Super Admin, Admin Balitbang, Verifikator Balitbang,
Operator OPD, dan pengguna umum sesuai hak akses.

------------------------------------------------------------------------

## 1. Latar Belakang

MITRA HUB merupakan platform kolaborasi dan integrasi kajian daerah
untuk menghimpun, mengelola, menghubungkan, dan memanfaatkan hasil
kajian seluruh Organisasi Perangkat Daerah (OPD).

Dokumen yang dapat dihimpun meliputi laporan penelitian, kajian teknis,
studi kelayakan, evaluasi program, naskah akademik, kajian kebijakan,
rekomendasi kebijakan, dokumen perencanaan berbasis kajian, hasil kerja
sama penelitian, dan analisis pembangunan daerah.

Agar dokumen dapat dimanfaatkan, diperlukan proses penataan dan
pemeriksaan informasi. Balitbang berperan sebagai **Kurator dan
Verifikator Dokumen**: memastikan informasi jelas, metadata lengkap,
klasifikasi sesuai, sumber dapat ditelusuri, serta hak akses tepat.

Balitbang tidak mengambil alih tanggung jawab OPD terhadap substansi
penelitian.

## 2. Tujuan Modul

1.  Memastikan metadata dokumen lengkap dan terstandar.
2.  Mengelompokkan dokumen berdasarkan sektor, bidang, jenis, tahun, dan
    lokasi.
3.  Memastikan identitas dokumen sesuai dengan file yang diunggah.
4.  Memastikan sumber dokumen dapat diketahui.
5.  Memastikan status akses sesuai.
6.  Mencegah dokumen yang tidak lengkap langsung dipublikasikan.
7.  Memudahkan OPD menemukan dan menggunakan kajian.
8.  Menjaga keteraturan basis pengetahuan daerah.

## 3. Konsep dan Ruang Lingkup Peran

### 3.1 Kurator Dokumen

Kurator mengelola, menata, dan mengelompokkan dokumen agar mudah
ditemukan serta dimanfaatkan.

Tanggung jawab: - Mengelompokkan dokumen berdasarkan sektor dan
bidang. - Memastikan metadata terisi. - Menentukan atau memperbaiki
klasifikasi. - Memastikan ringkasan dan kata kunci tersedia. -
Mengidentifikasi kemungkinan dokumen duplikat. - Mengelola kategori dan
struktur repository. - Memastikan dokumen mudah ditelusuri melalui
pencarian.

### 3.2 Verifikator Dokumen

Verifikator memeriksa kelengkapan administratif dan kesesuaian informasi
sebelum dokumen dipublikasikan.

Tanggung jawab: - Memeriksa kelengkapan metadata. - Mencocokkan metadata
dengan isi dokumen. - Memeriksa identitas OPD pemilik. - Memastikan file
dapat dibuka dan dibaca. - Memeriksa informasi sumber dokumen. -
Memeriksa klasifikasi dan kategori. - Memeriksa status hak akses dan
kelayakan publikasi. - Memberikan catatan perbaikan. - Merekomendasikan
persetujuan atau penolakan sesuai ketentuan.

### 3.3 Batasan Kewenangan

Verifikasi Balitbang merupakan pemeriksaan administratif, kelengkapan
informasi, keterlacakan sumber, dan kelayakan pengelolaan dokumen.
Balitbang tidak otomatis menjamin kebenaran data, validitas metodologi,
atau seluruh kesimpulan penelitian. Tanggung jawab substansi kajian
tetap berada pada OPD atau pihak penghasil dokumen.

## 4. Peran dan Hak Akses Pengguna

Sistem menerapkan **Role-Based Access Control (RBAC)**.

### 4.1 Super Admin

-   Mengelola seluruh akun pengguna dan data OPD.
-   Mengelola kategori, klasifikasi, dan konfigurasi sistem.
-   Mengatur hak akses pengguna.
-   Melihat seluruh dokumen sesuai kewenangan.
-   Melihat aktivitas sistem dan pengaturan publikasi.

### 4.2 Admin Balitbang

-   Melihat dokumen yang diunggah OPD.
-   Mengelola metadata, kategori, dan klasifikasi.
-   Menugaskan dokumen kepada verifikator.
-   Melihat hasil verifikasi.
-   Mengembalikan dokumen untuk diperbaiki.
-   Menyetujui publikasi sesuai kewenangan.
-   Melihat statistik dan riwayat aktivitas.

### 4.3 Verifikator Balitbang

-   Melihat dokumen yang ditugaskan.
-   Memeriksa metadata dan file.
-   Mengisi checklist pemeriksaan.
-   Memberikan catatan koreksi.
-   Merekomendasikan persetujuan atau perbaikan.
-   Melihat riwayat verifikasi.

Verifikator tidak boleh mengubah substansi penelitian milik OPD.

### 4.4 Operator OPD

-   Mengunggah dokumen dan mengisi metadata.
-   Melihat status dokumen milik OPD-nya.
-   Memperbaiki metadata berdasarkan catatan Balitbang.
-   Mengunggah ulang dokumen jika diperlukan.
-   Melihat dokumen yang dipublikasikan dan riwayat pengajuan.

Operator OPD tidak dapat menyetujui dokumennya sendiri.

### 4.5 Pengguna Umum

-   Melihat dokumen yang ditetapkan untuk akses publik.
-   Mencari dokumen dan melihat metadata publik.
-   Mengunduh dokumen apabila izin unduh diberikan.

Pengguna umum tidak dapat melihat dokumen internal atau terbatas.

## 5. Alur Kerja Pengelolaan Dokumen

### 5.1 Pengunggahan Dokumen

OPD mengunggah dokumen dan mengisi: - Judul kajian. - OPD pemilik. -
Tahun kajian. - Jenis dokumen. - Sektor/bidang kajian. - Lokasi
kajian. - Penyusun atau tim peneliti. - Ringkasan. - Kata kunci. - File
dokumen. - Status akses. - Kontak atau penanggung jawab dokumen.

Setelah dikirim, status menjadi **Menunggu Verifikasi**. Dokumen belum
ditampilkan sebagai dokumen terverifikasi.

### 5.2 Pemeriksaan Administratif

Verifikator memeriksa apakah file berhasil diunggah dan dapat dibuka,
judul tersedia, OPD teridentifikasi, tahun tersedia, jenis dan sektor
dipilih, ringkasan dan kata kunci tersedia, serta sumber dokumen jelas.

Jika ada kekurangan, dokumen dikembalikan dengan status **Perlu
Perbaikan**. Catatan perbaikan wajib disediakan.

### 5.3 Verifikasi Informasi

Verifikator mencocokkan: - Judul metadata dengan judul dokumen. - Tahun
kajian dengan informasi dalam dokumen. - OPD pemilik dengan sumber
dokumen. - Lokasi kajian dengan isi dokumen. - Jenis kajian dengan
karakter dokumen.

### 5.4 Kurasi dan Klasifikasi

Balitbang memastikan dokumen ditempatkan pada kategori yang tepat.

  Kategori        Contoh bidang
  --------------- -------------------------------------------
  Ekonomi         UMKM, perdagangan, investasi
  Pendidikan      Pendidikan dasar, pendidikan menengah
  Kesehatan       Pelayanan kesehatan, kesehatan masyarakat
  Infrastruktur   Jalan, jembatan, transportasi
  Pertanian       Tanaman pangan, perkebunan, peternakan
  Lingkungan      Persampahan, kehutanan, pencemaran
  Pemerintahan    Pelayanan publik, kelembagaan
  Sosial          Kemiskinan, pemberdayaan masyarakat
  Pariwisata      Destinasi, ekonomi kreatif

Kategori dan subkategori harus dapat dikelola melalui halaman
administrasi, bukan di-hardcode.

### 5.5 Pemeriksaan Hak Akses

Pilihan akses: 1. **Publik:** dapat dilihat semua pengguna; unduhan
mengikuti izin. 2. **Internal OPD:** hanya pengguna internal yang
berwenang. 3. **Terbatas:** hanya pengguna atau kelompok yang diberi
izin. 4. **Metadata Publik, File Terbatas:** metadata dapat ditemukan,
file lengkap memerlukan izin.

Penetapan akses mempertimbangkan persetujuan OPD pemilik, kebijakan
informasi, dan perlindungan data.

### 5.6 Persetujuan dan Publikasi

Jika dokumen memenuhi persyaratan: - Verifikator menyelesaikan
pemeriksaan dan memberi rekomendasi. - Admin Balitbang atau pejabat
berwenang menyetujui publikasi. - Status verifikasi menjadi
**Terverifikasi**. - Status publikasi menjadi **Dipublikasikan** ketika
ditayangkan. - Dokumen tersedia sesuai hak akses.

## 6. Status Dokumen

  -----------------------------------------------------------------------
  Status                              Penjelasan
  ----------------------------------- -----------------------------------
  Draft                               Dokumen sedang diisi OPD dan belum
                                      dikirim

  Menunggu Verifikasi                 Dokumen dikirim dan menunggu
                                      pemeriksaan

  Dalam Pemeriksaan                   Dokumen sedang diperiksa Balitbang

  Perlu Perbaikan                     Dokumen dikembalikan kepada OPD

  Diajukan Kembali                    OPD telah memperbaiki dan mengirim
                                      ulang

  Menunggu Persetujuan                Pemeriksaan selesai, menunggu
                                      persetujuan publikasi

  Terverifikasi                       Dokumen lolos pemeriksaan

  Dipublikasikan                      Dokumen tersedia di repository
                                      sesuai hak akses

  Ditolak                             Pengajuan tidak dapat diterima
                                      dengan alasan tercatat

  Diarsipkan                          Dokumen tidak lagi ditampilkan
                                      sebagai dokumen aktif
  -----------------------------------------------------------------------

**Ketentuan desain:** Status verifikasi dan status publikasi sebaiknya
disimpan terpisah. Dokumen dapat terverifikasi tetapi belum
dipublikasikan.

## 7. Standar Metadata Dokumen

  Field                Wajib             Keterangan
  -------------------- ----------------- -------------------------------------------
  ID Dokumen           Otomatis          Identitas unik
  Judul Kajian         Ya                Nama dokumen
  OPD Pemilik          Ya                OPD yang bertanggung jawab
  Tahun Kajian         Ya                Tahun pelaksanaan/penerbitan
  Jenis Dokumen        Ya                Penelitian, kajian teknis, evaluasi, dll.
  Sektor               Ya                Bidang utama
  Subbidang            Opsional          Kategori lebih spesifik
  Lokasi Kajian        Ya                Wilayah objek kajian
  Penyusun             Opsional          Penulis/tim penyusun
  Ringkasan            Ya                Gambaran singkat isi kajian
  Kata Kunci           Ya                Istilah pencarian
  Tanggal Unggah       Otomatis          Tanggal unggah
  Pengunggah           Otomatis          Akun pengunggah
  File Dokumen         Ya                File utama
  Status Akses         Ya                Publik, internal, terbatas
  Sumber Dokumen       Ya                Asal/dasar kepemilikan
  Catatan Verifikasi   Manual/otomatis   Catatan pemeriksaan
  Status Verifikasi    Otomatis          Status pemeriksaan
  Status Publikasi     Otomatis          Status penayangan

Sistem harus mendukung penambahan metadata di kemudian hari.

## 8. Fitur Utama Modul

### 8.1 Dashboard Kurator dan Verifikator

Tampilkan: - Total dokumen masuk. - Menunggu verifikasi. - Dalam
pemeriksaan. - Perlu perbaikan. - Menunggu persetujuan. -
Terverifikasi. - Dipublikasikan. - Dokumen berdasarkan OPD dan sektor. -
Aktivitas verifikasi terbaru.

Sediakan navigasi cepat ke setiap antrean pekerjaan.

### 8.2 Daftar Dokumen Masuk

Kolom tabel: - Nomor. - Judul kajian. - OPD. - Tahun. - Sektor. -
Tanggal pengajuan. - Status. - Verifikator. - Aksi.

Fitur: - Pencarian judul. - Filter OPD, tahun, sektor, jenis, dan
status. - Pengurutan dan pagination. - Detail dokumen. - Unduh sesuai
hak akses.

### 8.3 Halaman Detail Dokumen

Tampilkan: - **Informasi dokumen:** judul, OPD, tahun, jenis, sektor,
lokasi, penyusun, ringkasan, kata kunci. - **Pratinjau:** pratinjau PDF
jika tersedia, buka dokumen, dan unduh sesuai izin. - **Pemeriksaan:**
checklist metadata dan catatan verifikator. - **Informasi akses:**
status akses, izin unduh, keterangan pembatasan. - **Riwayat:** tanggal
unggah, perubahan, verifikasi, dan petugas yang bertindak.

### 8.4 Checklist Verifikasi

Checklist awal: - \[ \] File berhasil diunggah. - \[ \] File dapat
dibuka. - \[ \] Judul dokumen tersedia. - \[ \] Nama OPD sesuai. - \[ \]
Tahun kajian tersedia. - \[ \] Jenis dokumen sesuai. - \[ \] Kategori
sektor sesuai. - \[ \] Lokasi kajian tersedia. - \[ \] Ringkasan
tersedia. - \[ \] Kata kunci tersedia. - \[ \] Sumber dokumen jelas. -
\[ \] Status akses telah diperiksa. - \[ \] Tidak ditemukan informasi
yang jelas-jelas tidak boleh dipublikasikan.

Sistem harus membedakan pemeriksaan wajib dan opsional. Verifikator
tidak dapat merekomendasikan kelulusan jika persyaratan wajib belum
dipenuhi. Checklist ini merupakan pemeriksaan administratif, bukan
penilaian ilmiah metodologi penelitian.

### 8.5 Catatan Perbaikan

Verifikator dapat memberi catatan seperti: - Ringkasan belum diisi. -
Tahun dokumen belum sesuai. - Kategori sektor perlu disesuaikan. - File
tidak dapat dibuka. - Identitas OPD belum jelas. - Status akses perlu
dikonfirmasi.

OPD dapat melihat catatan tersebut melalui dashboard.

### 8.6 Manajemen Kategori

Admin Balitbang dapat menambah, mengubah, menonaktifkan kategori,
menambahkan subkategori, mengelola jenis dokumen, dan mengelola kata
kunci standar. Kategori tidak boleh di-hardcode.

### 8.7 Deteksi Potensi Duplikasi

Sistem dapat memberi peringatan berdasarkan judul mirip, OPD sama, tahun
sama, kata kunci serupa, atau tema kajian mirip.

Contoh pesan: "Perhatian: Sistem menemukan dokumen lain yang memiliki
kemiripan dengan dokumen ini."

Ketentuan: - Kemiripan bukan berarti duplikat. - Sistem tidak boleh
otomatis menolak dokumen karena tema serupa. - Keputusan tetap dilakukan
petugas. - Kajian bertopik sama dapat berbeda lokasi, periode, metode,
atau tujuan.

### 8.8 Riwayat Aktivitas (Audit Trail)

Catat pengunggah, pengubah metadata, petugas verifikasi, pemberi
catatan, penyetuju publikasi, waktu perubahan status, dan rincian
perubahan. Riwayat tidak dapat dihapus atau diubah oleh pengguna biasa.

## 9. Alur Status dan Perpindahan Dokumen

1.  OPD membuat dokumen.
2.  OPD mengunggah dan mengirim dokumen.
3.  Sistem memberi status Menunggu Verifikasi.
4.  Balitbang memeriksa dokumen.
5.  Jika ada kekurangan, status menjadi Perlu Perbaikan.
6.  OPD melakukan perbaikan.
7.  OPD mengirim ulang dokumen.
8.  Verifikator memeriksa kembali.
9.  Jika lolos, status menjadi Menunggu Persetujuan.
10. Admin atau pejabat berwenang menyetujui publikasi.
11. Dokumen menjadi Terverifikasi.
12. Dokumen dipublikasikan sesuai status akses.

Alur alternatif: - Dokumen dapat ditolak dengan alasan wajib dicatat. -
Dokumen dapat diarsipkan tanpa menghapus riwayat. - Dokumen yang sudah
dipublikasikan dapat diperbarui melalui revisi dan verifikasi ulang.

## 10. Struktur Menu Aplikasi

### Menu Admin Balitbang

1.  Dashboard
2.  Repository Dokumen
3.  Dokumen Masuk
4.  Verifikasi Dokumen
5.  Kurasi dan Klasifikasi
6.  Menunggu Persetujuan
7.  Dokumen Terverifikasi
8.  Dokumen Perlu Perbaikan
9.  Kategori dan Sektor
10. Data OPD
11. Pengguna dan Hak Akses
12. Riwayat Aktivitas
13. Laporan dan Statistik
14. Pengaturan Sistem

### Menu Operator OPD

1.  Dashboard OPD
2.  Unggah Kajian
3.  Dokumen Saya
4.  Menunggu Verifikasi
5.  Perlu Perbaikan
6.  Dokumen Terverifikasi
7.  Riwayat Pengajuan
8.  Profil OPD

## 11. Kebutuhan Database

Rancangan berikut bersifat konseptual. Nama tabel dan tipe data dapat
disesuaikan dengan database proyek.

### 11.1 `users`

-   `id`
-   `name`
-   `email`
-   `password_hash`
-   `role_id`
-   `opd_id`
-   `is_active`
-   `created_at`
-   `updated_at`

### 11.2 `roles`

-   `id`
-   `name`
-   `description`
-   `created_at`
-   `updated_at`

### 11.3 `opds`

-   `id`
-   `opd_name`
-   `opd_code`
-   `description`
-   `contact_person`
-   `email`
-   `is_active`
-   `created_at`
-   `updated_at`

### 11.4 `documents`

-   `id`
-   `document_code`
-   `title`
-   `opd_id`
-   `document_type_id`
-   `sector_id`
-   `sub_sector_id`
-   `year`
-   `location`
-   `author`
-   `abstract`
-   `keywords`
-   `source_information`
-   `file_path`
-   `original_filename`
-   `mime_type`
-   `file_size`
-   `access_level`
-   `allow_download`
-   `verification_status`
-   `publication_status`
-   `uploaded_by`
-   `verified_by`
-   `approved_by`
-   `submitted_at`
-   `verified_at`
-   `published_at`
-   `created_at`
-   `updated_at`
-   `archived_at`

### 11.5 `document_types`

-   `id`
-   `name`
-   `description`
-   `is_active`

### 11.6 `sectors`

-   `id`
-   `name`
-   `description`
-   `parent_id`
-   `is_active`

### 11.7 `verification_checklists`

-   `id`
-   `checklist_name`
-   `description`
-   `is_required`
-   `is_active`

### 11.8 `document_verifications`

-   `id`
-   `document_id`
-   `verifier_id`
-   `checklist_id`
-   `is_passed`
-   `notes`
-   `created_at`

### 11.9 `document_revision_requests`

-   `id`
-   `document_id`
-   `requested_by`
-   `revision_notes`
-   `revision_status`
-   `created_at`
-   `resolved_at`

### 11.10 `document_status_histories`

-   `id`
-   `document_id`
-   `old_status`
-   `new_status`
-   `changed_by`
-   `notes`
-   `created_at`

### 11.11 `document_permissions`

-   `id`
-   `document_id`
-   `user_id`
-   `opd_id`
-   `permission_type`
-   `granted_by`
-   `created_at`

### 11.12 `activity_logs`

-   `id`
-   `user_id`
-   `action`
-   `entity_type`
-   `entity_id`
-   `description`
-   `ip_address`
-   `created_at`

Catatan teknis: - Gunakan foreign key untuk integritas relasi. - Gunakan
indeks pada judul, OPD, tahun, sektor, dan status. - Simpan file pada
penyimpanan aman, bukan sebagai data biner langsung dalam tabel. -
Gunakan soft delete atau mekanisme arsip. - Simpan password menggunakan
hashing aman. - Data sensitif tidak boleh dapat diakses hanya dengan
mengetahui URL file.

## 12. Kebutuhan Keamanan

Sistem harus menerapkan: 1. Autentikasi pengguna. 2. Hak akses
berdasarkan peran. 3. Validasi file saat unggah. 4. Pembatasan ukuran
dan jenis file. 5. Penyimpanan file yang tidak dapat diakses langsung
tanpa otorisasi. 6. Validasi izin sebelum pratinjau dan unduh. 7.
Perlindungan akses lintas OPD. 8. Pencatatan aktivitas penting. 9.
Perlindungan metadata dari perubahan tidak berwenang. 10. Backup data
berkala. 11. Pengamanan data pribadi dan dokumen terbatas.

Format file yang dapat dipertimbangkan: PDF sebagai format utama
publikasi, DOCX, XLSX, PPTX, ODT, dan ODS. Jenis file yang diizinkan
harus dapat diatur administrator. Validasi harus memeriksa ekstensi dan
tipe konten file, bukan hanya nama file.

## 13. Kebutuhan Pencarian Repository

Pencarian berdasarkan: - Judul kajian. - OPD. - Tahun. - Jenis kajian. -
Sektor. - Lokasi. - Kata kunci. - Isi ringkasan.

Hasil pencarian wajib memperhatikan hak akses pengguna.

Setiap hasil menampilkan judul, OPD pemilik, tahun, sektor, jenis
dokumen, ringkasan, kata kunci, status akses, tombol detail, dan tombol
unduh jika diizinkan.

## 14. Laporan dan Statistik

Laporan yang diperlukan: 1. Jumlah dokumen berdasarkan OPD. 2. Jumlah
dokumen berdasarkan tahun. 3. Jumlah dokumen berdasarkan sektor. 4.
Jumlah dokumen berdasarkan jenis kajian. 5. Jumlah dokumen
terverifikasi. 6. Jumlah dokumen menunggu verifikasi. 7. Jumlah dokumen
perlu perbaikan. 8. Jumlah dokumen dipublikasikan. 9. Jumlah OPD aktif
mengunggah kajian. 10. Jumlah dokumen diarsipkan.

Laporan dapat diekspor ke Excel atau PDF.

## 15. Notifikasi Sistem

### Untuk OPD

-   Dokumen berhasil dikirim.
-   Dokumen sedang diperiksa.
-   Dokumen perlu diperbaiki.
-   Dokumen disetujui.
-   Dokumen dipublikasikan.
-   Dokumen ditolak.

### Untuk Balitbang

-   Ada dokumen baru.
-   Ada dokumen diajukan kembali.
-   Ada dokumen menunggu persetujuan.
-   Ada dokumen yang belum ditangani dalam jangka waktu tertentu.

Notifikasi dapat dimulai dari dashboard. Integrasi email atau kanal
komunikasi lain dapat dikembangkan kemudian.

## 16. Standar Kualitas Pengelolaan Dokumen

Dokumen memenuhi standar pengelolaan apabila: 1. Identitas dokumen
jelas. 2. OPD pemilik diketahui. 3. Tahun kajian tersedia. 4. Jenis dan
sektor sesuai. 5. Ringkasan dapat dipahami. 6. Kata kunci relevan. 7.
File dapat diakses sesuai hak akses. 8. Sumber dokumen dapat ditelusuri.
9. Metadata tidak bertentangan dengan identitas dokumen. 10. Dokumen
telah melalui proses verifikasi.

Standar ini berfokus pada kelengkapan dan keteraturan informasi, bukan
sertifikasi kebenaran ilmiah dokumen.

## 17. Indikator Keberhasilan Modul

Indikator: - Persentase dokumen dengan metadata lengkap. - Jumlah
dokumen yang dikurasi. - Jumlah dokumen yang diverifikasi. - Rata-rata
waktu verifikasi. - Jumlah dokumen yang dikembalikan untuk perbaikan. -
Jumlah OPD aktif mengunggah kajian. - Jumlah dokumen yang ditemukan
melalui pencarian. - Jumlah dokumen yang dimanfaatkan OPD lain.

Contoh target awal yang dapat disesuaikan:

  Indikator                                                  Target awal
  ---------------------------------------- -----------------------------
  Metadata dokumen lengkap                                   Minimal 90%
  Dokumen diverifikasi sebelum publikasi                            100%
  OPD memiliki akun                                  Seluruh OPD sasaran
  Riwayat verifikasi tercatat                                       100%
  Dokumen memiliki klasifikasi               100% dokumen dipublikasikan

## 18. Tahapan Pengembangan

### Tahap 1 --- Fitur Dasar

-   Login dan autentikasi.
-   Role dan hak akses.
-   Manajemen OPD.
-   Unggah dokumen.
-   Form metadata.
-   Daftar dokumen.
-   Dashboard Balitbang.
-   Pemeriksaan dokumen.
-   Catatan perbaikan.
-   Persetujuan publikasi.
-   Repository dokumen.

### Tahap 2 --- Fitur Pengelolaan

-   Klasifikasi sektor dan jenis dokumen.
-   Checklist verifikasi.
-   Riwayat aktivitas.
-   Notifikasi.
-   Filter dan pencarian lanjutan.
-   Ekspor laporan.
-   Pengaturan akses dokumen.

### Tahap 3 --- Fitur Pengembangan

-   Deteksi potensi dokumen serupa.
-   Pencarian isi dokumen.
-   Rekomendasi kajian terkait.
-   Analisis statistik repository.
-   Integrasi kebutuhan kajian antar-OPD.
-   Pengembangan kolaborasi lintas OPD.

## 19. Kriteria Penerimaan (Acceptance Criteria)

Fitur siap digunakan apabila: 1. OPD dapat mengunggah dokumen dan
mengisi metadata. 2. Sistem menyimpan dokumen dengan identitas unik. 3.
Dokumen baru masuk ke antrean verifikasi. 4. Verifikator dapat melihat
detail dan file. 5. Verifikator dapat memeriksa metadata dengan
checklist. 6. Verifikator dapat memberi catatan perbaikan. 7. OPD dapat
melihat dan menindaklanjuti catatan. 8. OPD dapat mengirim ulang dokumen
yang diperbaiki. 9. Admin dapat menyetujui publikasi. 10. Dokumen
terverifikasi dapat dipublikasikan sesuai hak akses. 11. Dokumen
terbatas tidak dapat diakses pengguna tanpa izin. 12. Setiap perubahan
status tercatat. 13. Pencarian hanya menampilkan dokumen sesuai izin
pengguna. 14. Admin dapat melihat statistik. 15. OPD tidak dapat
menyetujui dokumennya sendiri.

## 20. Instruksi Implementasi untuk Claude

Gunakan spesifikasi ini sebagai acuan pengembangan modul Kurator dan
Verifikator Dokumen pada aplikasi MITRA HUB.

### 20.1 Prinsip Implementasi

1.  Pelajari struktur proyek sebelum melakukan perubahan.
2.  Jangan membuat ulang aplikasi jika sudah ada fitur yang berjalan.
3.  Pertahankan desain, komponen, autentikasi, dan pola arsitektur yang
    digunakan.
4.  Gunakan teknologi dan database yang sudah tersedia.
5.  Jangan mengganti framework tanpa alasan teknis kuat.
6.  Terapkan RBAC pada halaman dan endpoint terkait.
7.  Pisahkan verifikasi, kurasi, persetujuan, dan publikasi.
8.  Pastikan perpindahan status valid.
9.  Terapkan validasi frontend dan backend.
10. Jangan tampilkan file terbatas kepada pengguna tanpa hak.
11. Catat tindakan penting dalam audit trail.
12. Gunakan desain sederhana, modern, profesional, dan mudah digunakan
    pegawai pemerintahan.
13. Pastikan antarmuka responsif.
14. Gunakan Bahasa Indonesia pada label, menu, notifikasi, dan pesan
    sistem.

### 20.2 Tahapan Pengerjaan

**Tahap A --- Audit Proyek** - Periksa struktur folder. - Identifikasi
framework dan database. - Identifikasi sistem login dan role. -
Identifikasi komponen UI. - Identifikasi fitur repository yang sudah
berjalan. - Laporkan bagian yang dapat digunakan kembali.

**Tahap B --- Rancangan Teknis** - Buat rancangan database dan relasi
tabel. - Buat rancangan alur status dokumen. - Buat rancangan hak
akses. - Buat rancangan halaman. - Jelaskan file atau modul yang perlu
dibuat dan diubah.

**Tahap C --- Implementasi Fitur Dasar** - Bangun manajemen metadata. -
Bangun unggah dokumen dan daftar dokumen. - Bangun dashboard Balitbang
dan detail dokumen. - Bangun proses verifikasi dan catatan perbaikan. -
Bangun persetujuan publikasi.

**Tahap D --- Pengujian** - Uji alur OPD, verifikator, dan admin. - Uji
akses dokumen publik dan terbatas. - Uji validasi metadata dan perubahan
status. - Uji keamanan file. - Uji tampilan responsif.

**Tahap E --- Penyempurnaan** - Perbaiki bug. - Rapikan antarmuka. -
Optimalkan pencarian. - Pastikan audit trail berfungsi. - Pastikan
kriteria penerimaan terpenuhi.

### 20.3 Prompt Awal untuk Claude

> Saya sedang mengembangkan aplikasi MITRA HUB, yaitu platform
> kolaborasi dan integrasi kajian antar-OPD.
>
> Saya memberikan dokumen spesifikasi modul Kurator dan Verifikator
> Dokumen. Pelajari spesifikasi tersebut dan sesuaikan dengan struktur
> proyek MITRA HUB yang sudah ada.
>
> Untuk tahap pertama, jangan langsung menulis atau mengubah kode.
>
> Lakukan terlebih dahulu: 1. Audit struktur proyek yang sudah ada. 2.
> Identifikasi framework, database, sistem autentikasi, dan role
> pengguna. 3. Identifikasi fitur repository dan manajemen dokumen yang
> sudah tersedia. 4. Bandingkan fitur yang sudah ada dengan kebutuhan
> dalam spesifikasi. 5. Identifikasi fitur yang belum tersedia. 6. Buat
> rencana implementasi yang tidak merusak fitur yang sudah berjalan.
>
> Setelah itu, sampaikan hasil audit dan rekomendasi tahapan pengerjaan
> kepada saya. Tunggu persetujuan saya sebelum melakukan perubahan kode.

### 20.4 Instruksi Penting

-   Jangan menghapus fitur yang sudah berjalan.
-   Jangan membuat data contoh permanen di database produksi.
-   Jangan menggunakan data statis sebagai pengganti database pada fitur
    yang seharusnya dinamis.
-   Jangan menganggap dokumen yang diunggah otomatis terverifikasi.
-   Jangan mengizinkan OPD menyetujui dokumennya sendiri.
-   Jangan menganggap kesamaan judul/topik sebagai bukti dokumen
    duplikat.
-   Pastikan semua tindakan verifikasi dan publikasi memiliki jejak
    aktivitas.
-   Jika kebutuhan belum jelas, jelaskan asumsi dan minta konfirmasi
    sebelum mengambil keputusan arsitektur yang berdampak besar.

## 21. Penutup

Modul Kurator dan Verifikator Dokumen merupakan bagian penting dari
MITRA HUB. Melalui modul ini, Balitbang menjalankan fungsi pengelolaan
pengetahuan daerah dengan memastikan hasil kajian OPD terdokumentasi
secara terstruktur, memiliki informasi yang jelas, mudah ditemukan, dan
dapat dimanfaatkan sesuai hak akses.

Dengan pengelolaan yang baik, MITRA HUB tidak hanya menjadi tempat
penyimpanan dokumen, tetapi berkembang menjadi basis pengetahuan bersama
yang mendukung kolaborasi penelitian dan pengambilan kebijakan berbasis
bukti di daerah.

**MITRA HUB --- Menghubungkan Kajian, Membangun Kolaborasi, Menguatkan
Kebijakan.**

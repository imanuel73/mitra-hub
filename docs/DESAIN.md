# Panduan Desain MITRA HUB

Referensi visual: `docs/referensi/ui-referensi.jpg`

Gaya: gelap elegan + aksen oranye + bagian krem terang. Modern, tegas, profesional.
Hanya gaya visual yang ditiru. Jangan menyalin teks, logo, atau merek dari gambar referensi.

> Catatan untuk agen AI: jika Anda tidak dapat membaca gambar referensi, gunakan
> dokumen ini sepenuhnya dan jangan menebak gaya visual.

## 1. Warna

Nilai di bawah adalah perkiraan dari gambar referensi dan dapat disesuaikan.
Simpan sebagai design tokens terpusat (CSS variables / konfigurasi tema), bukan
nilai warna yang tersebar di komponen.

| Token | Nilai | Pemakaian |
|---|---|---|
| `--bg-dark` | `#0F0F10` | Latar gelap utama (sidebar, header, hero, login) |
| `--surface-dark` | `#1A1A1C` | Kartu gelap |
| `--border-dark` | `#2A2A2D` | Garis tepi di area gelap |
| `--bg-cream` | `#F6F1EA` | Latar area konten |
| `--surface-light` | `#FFFFFF` | Kartu di area terang |
| `--accent` | `#FF5A1F` | Aksen/merek: tombol utama, sorotan |
| `--accent-hover` | `#E64A12` | Hover tombol utama |
| `--text-on-dark` | `#FFFFFF` | Teks utama di area gelap |
| `--text-on-dark-muted` | `#B8B8BD` | Teks sekunder di area gelap |
| `--text-on-light` | `#141414` | Teks utama di area terang |
| `--text-on-light-muted` | `#5C5C62` | Teks sekunder di area terang |

## 2. Warna Status Dokumen

Jangan memakai oranye merek untuk status, agar badge tidak terbaca seperti tombol.

| Status | Warna |
|---|---|
| Draft | Abu-abu |
| Menunggu Verifikasi | Kuning/amber |
| Dalam Pemeriksaan | Biru |
| Perlu Perbaikan | Merah |
| Diajukan Kembali | Ungu |
| Menunggu Persetujuan | Biru kehijauan (teal) |
| Terverifikasi | Hijau |
| Dipublikasikan | Hijau tua / biru tua |
| Ditolak | Merah tua |
| Diarsipkan | Abu-abu gelap |

Gaya badge: latar tint lembut + teks berwarna + titik indikator kecil.

Status verifikasi dan status publikasi ditampilkan sebagai dua badge terpisah
(`VerificationBadge` dan `PublicationBadge`).

## 3. Tipografi

- Font: Plus Jakarta Sans atau Inter.
- Judul besar: tebal (700). Kata kunci dalam judul boleh disorot warna aksen.
- Teks isi minimal 14px. Teks tabel 13-14px.
- Hindari teks abu-abu kecil di atas latar gelap (kontras rendah).

## 4. Bentuk dan Komponen

- Kartu: radius 20-24px.
- Tombol: bentuk pil (radius penuh).
  - Utama: oranye solid + ikon panah.
  - Kedua: outline.
- Ikon: garis tipis (stroke 1.5), set Lucide.
- Label kecil bertitik oranye di atas judul bagian, contoh: `● TENTANG`.
- Kartu statistik: gelap, angka besar berwarna aksen.
- Strip statistik oranye untuk ringkasan di halaman publik.

## 5. Tata Letak per Area

| Area | Gaya |
|---|---|
| Halaman depan dan repository publik | Hero gelap, bagian krem, kartu layanan, strip statistik oranye, bagian "cara kerja" 5 langkah. Banyak ruang kosong. |
| Login | Panel gelap dengan aksen oranye dan bentuk abstrak seperti hero. |
| Dashboard (Admin, Verifikator, OPD) | Sidebar gelap + header gelap, area konten krem, kartu putih. |
| Tabel, form, checklist, detail dokumen | Latar terang agar nyaman dibaca lama. Lebih rapat dan padat data. |

## 6. Aturan

1. Satu aksi utama berwarna oranye per layar.
2. Kontras teks memenuhi WCAG AA.
3. Mode terang di area kerja. Gelap penuh hanya untuk hero, login, dan sidebar.
4. Semua label, menu, dan pesan dalam Bahasa Indonesia.
5. Antarmuka responsif (desktop, tablet, ponsel).
6. Aksesibilitas dasar: label form, fokus keyboard, atribut aria pada modal dan menu.
7. Gunakan satu sumber data terpusat untuk status, kategori, dan sektor. Jangan hardcode di komponen.

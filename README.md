# Portofolio Reza Mahardi

Website portofolio sederhana berbasis HTML, CSS, dan JavaScript murni — tanpa
framework, tanpa build step. Cukup buka `index.html` di browser.

## Fitur

- Hero section dengan animasi blob
- Section Tentang, Proyek, Skill, dan Kontak
- Toggle tema **gelap / terang** (persisten via `localStorage`)
- Smooth scroll antar section
- Animasi reveal saat scroll (IntersectionObserver)
- Form kontak dengan validasi sederhana
- Responsif untuk desktop, tablet, dan mobile

## Cara Menjalankan

Opsi 1 — buka langsung:

```bash
open index.html      # macOS
xdg-open index.html  # Linux
```

Opsi 2 — server statis lokal (disarankan agar font/animasi optimal):

```bash
python3 -m http.server 8000
# lalu buka http://localhost:8000
```

## Struktur File

```
.
├── index.html   # Markup halaman
├── styles.css   # Styling & tema
├── script.js    # Interaksi (tema, form, animasi)
└── README.md
```

## Kustomisasi

- Ubah nama, deskripsi, dan daftar proyek pada `index.html`.
- Ganti palet warna pada blok `:root` di `styles.css`.
- Tambahkan section baru dengan mengikuti pola `<section class="section">`.

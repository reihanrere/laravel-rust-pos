# Restaurant POS — Sumber Acuan

| Bagian | Ringkasan |
| --- | --- |
| [Pertanyaan sebelumnya](#pertanyaan-sebelumnya) | Pilihan backend, login setelah reload, dan checkout tunai |
| [ERD](#erd) | Tiga tabel untuk kasir satu outlet |
| [Sprint](#sprint) | Checkout → riwayat → operasional kasir |

## Pertanyaan sebelumnya

- **8 Nov · Backend** — “kedepannya lebih baik rust atau golang? atau fokus backend typescript saja?” Keputusan awalnya Go. Percobaan ini pakai [Laravel Rust](https://github.com/laravel/rust) + PostgreSQL.
- **9 Nov · Auth** — *Kalau halaman di-reload, apa harus login ulang?* Keputusan awalnya access token di memori dan refresh lewat cookie HttpOnly. Auth dibahas lagi di Sprint 3.
- **1 Des · Checkout** — *Kalau harga berubah, tombol bayar diklik dua kali, atau penyimpanan gagal, apa yang kasir lihat?* Ini fokus sprint pertama.

Pertanyaan auth dan checkout diringkas dari diskusi sebelumnya.

## ERD

| Tabel | Kolom inti | Relasi |
| --- | --- | --- |
| `menu_items` | `id` PK, `name`, `price`, `is_active` | Satu menu bisa muncul di banyak detail pesanan |
| `orders` | `id` PK, `checkout_key` unik, `total`, `cash_received`, `created_at` | Satu pesanan punya satu atau lebih detail |
| `order_items` | `id` PK, `order_id` FK, `menu_item_id` FK, `item_name`, `unit_price`, `qty` | Setiap detail milik satu pesanan dan satu menu |

Simpan nominal sebagai rupiah bulat. Server hitung total dari harga menu, minta kasir konfirmasi ulang jika harga berubah, dan tolak tunai di bawah total. Simpan nama dan harga saat transaksi agar riwayat tetap akurat. Simpan pesanan beserta detail dalam satu transaksi DB. Retry checkout yang sama mengembalikan pesanan awal lewat `checkout_key`.

## Sprint

| Sprint | Tujuan | Bukti selesai |
| --- | --- | --- |
| 1 · Checkout | Kasir memilih menu, melihat total, bayar tunai, dan melihat kembalian | UI → Laravel Rust → PostgreSQL jalan. Uji tunai kosong/kurang, harga berubah, klik ganda, dan gagal simpan. |
| 2 · Riwayat | Kasir bisa membuka transaksi lama | Detail dan nominal lama tetap sama setelah menu diedit. |
| 3 · Operasional | Pengelola bisa menjalankan kasir harian | Prioritaskan login dan kelola menu. Shift dan rekap harian menyusul sesuai hasil review. |

**Ritme Agile solo** — Pilih satu target di awal sprint. Demo hasilnya, catat satu perbaikan cara kerja, lalu urutkan ulang backlog. [Referensi Scrum](https://www.scrum.org/node/71743)

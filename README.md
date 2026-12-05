# Website Kelas 7B

Website kelas untuk mencatat **tugas**, **buku kas** yang transparan, **prestasi**, dan **portofolio** kelas serta tiap murid. Setiap anggota masuk pakai **token** pribadi.

## Fitur

| Halaman | Siapa yang bisa lihat | Siapa yang bisa menulis |
|---|---|---|
| Tugas (`/tugas`) | Semua anggota (login) | Admin, sekretaris, koordinator mapel |
| Kas (`/kas`) | Semua anggota (login) | Admin, bendahara |
| Dinding prestasi (`/prestasi`) | Semua orang (publik) | Admin & sekretaris (untuk murid mana pun), murid (prestasinya sendiri) |
| Portofolio kelas (`/portofolio`) | Semua orang (publik) | Admin, sekretaris |
| Portofolio murid (`/portofolio/[id]`) | Semua orang (publik) | Murid itu sendiri (lewat `/profil`) |
| Admin (`/admin`) | Admin | Admin: tambah anggota, atur peran, buat/reset token |

**Token** berbentuk `7B-XXXX-XXXX`. Token hanya tampil sekali saat dibuat, dan di database yang disimpan cuma "sidik jari"-nya (hash SHA-256), jadi tidak ada yang bisa membaca token asli dari database. Reset token langsung mengeluarkan anggota itu dari semua perangkat.

## Cara deploy gratis (Neon + Vercel)

1. **Buat database gratis di [Neon](https://neon.tech).** Daftar, buat project baru, lalu salin *connection string* (diawali `postgresql://...`).
2. **Import repo ini ke [Vercel](https://vercel.com/new).** Pilih repo `web-kelas-7b`, framework otomatis terdeteksi sebagai Next.js.
3. Di langkah *Environment Variables*, tambahkan `DATABASE_URL` berisi connection string dari Neon.
4. Klik **Deploy**. Tabel database dibuat otomatis saat website pertama kali dibuka.
5. Buka website, kamu akan diarahkan ke `/setup` untuk membuat **akun admin pertama**. Simpan token admin baik-baik.
6. Masuk ke `/admin`, tambahkan 19 anggota satu per satu, lalu bagikan token masing-masing (misalnya lewat chat pribadi).

## Menjalankan di komputer sendiri

```bash
npm install
cp .env.example .env.local   # isi DATABASE_URL
npm run dev                  # buka http://localhost:3000
```

## Teknologi

Next.js (App Router + Server Actions), PostgreSQL (driver `postgres`), CSS biasa tanpa framework.

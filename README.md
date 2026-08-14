# StoreHub - Frontend Coding Test

Aplikasi frontend sederhana untuk menampilkan daftar produk, autentikasi, dan menambah produk baru. Dibangun dengan **React + Vite + TypeScript + TailwindCSS** dan mengonsumsi [Platzi Fake Store API](https://fakeapi.platzi.com).

## Fitur

- **Authentication** — Form login (username/password, required + validasi), dilindungi oleh route guard (`ProtectedRoute`).
- **Daftar Produk** — Tampilkan produk dari `GET /products`, dengan search bar (filter by nama) dan pagination.
- **Tambah Produk** — Form `POST /products` dengan validasi per-field, notifikasi sukses/error, dan update daftar tanpa reload.
- **Docker/Podman** — Siap dijalankan sebagai container.

## Teknologi

- React 19, TypeScript, Vite
- TailwindCSS 3
- Axios
- React Router DOM 7
- Bun (package manager) / Docker (opsional)

---

## Prasyarat

- [Bun](https://bun.sh) `>= 1.x` — untuk install & build.
- (Opsional) [Docker](https://www.docker.com) atau [Podman](https://podman.io) + `podman-compose` — untuk menjalankan via container.
- Node.js versi terbaru (kurang lebih, karena Vite 8).

> **Catatan:** Proyek ini memakai **Bun** (`bun.lock`), bukan npm/yarn. Jangan hapus `bun.lock`.

---

## Cara Menjalankan (setelah clone)

### 1. Clone & masuk ke direktori

```bash
git clone <URL-REPO> storehub
cd storehub
```

### 2. Install dependency

```bash
bun install
```

> Jika muncul error `lockfile had changes, but lockfile is frozen` artinya `bun.lock` belum sinkron dengan `package.json`. Jalankan `bun install` (tanpa flag) untuk regenerate lockfile.

### 3. Setup environment variable

Salin file contoh env, lalu isi valuenya:

```bash
cp .env.example .env
```

Isi `.env`:

```
VITE_API_BASE_URL=https://api.escuelajs.co/api/v1
```

> `VITE_API_BASE_URL` bisa diubah sesuai environment. File `.env` sudah di-ignore git, hanya `.env.example` yang di-push.

### 4a. Mode development

```bash
bun run dev
```

Buka `http://localhost:5173`.

### 4b. Build produksi

```bash
bun run build
bun run preview   # pratinjau hasil build di http://localhost:4173
```

---

## Menjalankan dengan Docker / Podman

### Menggunakan Docker

```bash
docker compose up --build
```

Buka `http://localhost:8080`.

### Menggunakan Podman

```bash
podman compose up --build
# atau
podman-compose up --build
```

Buka `http://localhost:8080`.

### Manual (tanpa compose)

```bash
# Docker
docker build -t storehub .
docker run --name storehub -p 8080:80 -d storehub

# Podman
podman build -t storehub .
podman run --name storehub -p 8080:80 -d storehub
```

### Stop container

```bash
docker compose down        # atau: podman compose down
# manual:
docker stop storehub && docker rm storehub
```

### Troubleshooting container

| Masalah | Solusi |
| --- | --- |
| Port 8080 sudah dipakai | Ganti port di `docker-compose.yml` (misal `3000:80`) |
| Build gagal `lockfile frozen` | Jalankan `bun install` di lokal dulu, lalu rebuild: `docker compose build --no-cache` |
| Halaman login tidak muncul | Cek log: `docker compose logs web` |
| Create produk gagal | API Platzi sedang tidak stabil — cek notifikasi error detail di aplikasi |

> **Catatan container:** `.dockerignore` mengecualikan `.env`, jadi saat build di container Vite memakai URL fallback yang sudah tertanam di `api.ts`. Untuk env di build produksi, gunakan build-arg (lihat bagian lanjutan).

---

## Login Akun Test

| Field | Value |
| --- | --- |
| Username | `john@mail.com` |
| Password | `changeme` |

---

## Script yang Tersedia

| Script | Perintah | Fungsi |
| --- | --- | --- |
| dev | `bun run dev` | Mode development (HMR) |
| build | `bun run build` | Typecheck + build produksi |
| preview | `bun run preview` | Pratinjau hasil build |
| lint | `bun run lint` | Jalankan ESLint |

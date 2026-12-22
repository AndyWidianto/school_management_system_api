# School Management System — Backend API

Backend REST API untuk sistem manajemen sekolah berbasis **NestJS**, **Prisma ORM**, dan **TypeScript** dengan autentikasi JWT (`HttpOnly` refresh token cookie) serta kontrol akses berbasis peran (**RBAC**: `ADMIN` dan `GURU`).

## Tech Stack

- **Framework:** NestJS
- **Bahasa:** TypeScript (ESM)
- **ORM:** Prisma (`prisma.config.ts`)
- **Validasi:** `class-validator` / `class-transformer` (`ValidationPipe`)
- **Testing:** Vitest (`vitest.config.ts`, `vitest.config.e2e.ts`)
- **Linter & Formatter:** oxlint (`oxlint.json`), Prettier (`.prettierrc`)

## Fitur Utama

- Autentikasi JWT dengan `accessToken` dan `HttpOnly` cookie `refreshToken` (`/api/v1/auth/login`, `/api/v1/auth/refreshToken`, `/api/v1/auth/logout`).
- Role-Based Access Control (RBAC):
  - `ADMIN`: Akses penuh (CRUD) data pengguna, guru, kelas, dan siswa.
  - `GURU`: Akses terbatas sesuai kelas yang diampu (`teacherId`).
- Dashboard ringkasan metrik sesuai role (`ADMIN` global vs. `GURU` scoped).
- Manajemen data **Student** dengan pencarian, filter (`classId`, `gender`: `L`/`P`), dan paginasi.
- Rate limiting menggunakan `@nestjs/throttler`.

## Struktur Project

```text
.
├── prisma/               # Schema Prisma, migrasi, dan seed
├── prisma.config.ts      # Konfigurasi Prisma
├── src/                  # Source code aplikasi NestJS
├── test/                 # End-to-end (e2e) tests
├── .env.example          # Template environment variable
├── nest-cli.json         # Konfigurasi Nest CLI
├── oxlint.json           # Konfigurasi linter oxlint
├── tsconfig.json         # Konfigurasi TypeScript
├── tsconfig.build.json   # Konfigurasi build TypeScript
├── vitest.config.ts      # Konfigurasi unit test Vitest
└── vitest.config.e2e.ts  # Konfigurasi e2e test Vitest
```

## Setup & Instalasi

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Siapkan environment variable:**

   Salin `.env.example` menjadi `.env`, lalu sesuaikan nilainya (seperti `DATABASE_URL`, JWT secret, dan konfigurasi CORS).

   ```bash
   cp .env.example .env
   ```

3. **Generate Prisma Client & jalankan migrasi:**

   ```bash
   npx prisma generate
   npx prisma migrate dev
   ```

4. **Seed database (opsional):**

   ```bash
   npx prisma db seed
   ```

## Menjalankan Aplikasi

```bash
# development
npm run start

# watch mode
npm run start:dev

# build & production mode
npm run build
npm run start:prod
```

## Testing

```bash
# unit tests
npm run test

# e2e tests
npm run test:e2e

# test coverage
npm run test:cov
```

## Linting & Formatting

```bash
# jalankan linter (sesuaikan dengan script di package.json)
npm run lint

# jalankan formatter (sesuaikan dengan script di package.json)
npm run format
```

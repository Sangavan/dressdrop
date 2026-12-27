# 👗 DressDrop

[![CI](https://github.com/Sangavan/dressdrop/actions/workflows/ci.yml/badge.svg)](https://github.com/Sangavan/dressdrop/actions/workflows/ci.yml)

Web and mobile app for a dress shop: latest arrivals, live stock,
Reserve & Try, Festival Mode and Price Drop Alerts.

## Structure
| Folder | What |
|---|---|
| `apps/api` | NestJS backend (Prisma + PostgreSQL, Google login, JWT) |
| `apps/web` | React + Vite + Tailwind website |
| `apps/mobile` | Expo (React Native) Android app |
| `packages/shared` | Shared TypeScript types (planned) |

## Tech
NestJS · Prisma 7 · PostgreSQL · React · TanStack Query · Expo ·
Google OAuth · Docker · AWS · GitHub Actions

## Getting started (development)

### 1. Requirements
- Node.js 22, Docker Desktop, Git
- For the mobile app: Android Studio + an Android phone with USB debugging

### 2. Environment files
Copy each example and fill in your values:
```
.env.example                   → .env
apps/api/.env.example          → apps/api/.env
apps/api/.env.docker.example   → apps/api/.env.docker
apps/web/.env.example          → apps/web/.env
apps/mobile/.env.example       → apps/mobile/.env
```

### 3. Install and set up the database
```bash
npm install
npm run db:up
npm run db:migrate
npm run db:generate
```

### 4. Run
```bash
npm run dev:api      # API     → http://localhost:3000/api
npm run dev:web      # Website → http://localhost:5173
npm run dev:mobile   # Mobile  → open the DressDrop dev build on your phone
```

## Run the full backend in Docker 🐳
Starts PostgreSQL, runs migrations automatically, then starts the API:
```bash
npm run stack:up     # API → http://localhost:3001/api
npm run stack:logs   # watch logs
npm run stack:down   # stop
```

## Useful URLs
| URL | What |
|---|---|
| http://localhost:3000/api/health | API health check (dev) |
| http://localhost:3001/api/health | API health check (Docker) |
| http://localhost:8080 | Adminer (database viewer, server: `db`) |


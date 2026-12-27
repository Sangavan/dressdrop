# syntax=docker/dockerfile:1

# =========================================================
# Stage 1: build  🔨  (install everything, compile TypeScript)
# =========================================================
FROM node:22-alpine AS build
WORKDIR /app

# 1. Copy ONLY the package files first (for faster rebuilds)
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY apps/mobile/package.json apps/mobile/

# 2. Install the API's packages (including dev tools for building)
#    The cache mount keeps downloaded packages between builds and stages,
#    so a retry (or stage 2) doesn't download everything again.
RUN --mount=type=cache,target=/root/.npm \
    npm ci -w apps/api --fetch-retries=5 --fetch-retry-maxtimeout=120000

# 3. Now copy the API source code
COPY apps/api apps/api

# 4. Generate the Prisma client, then compile NestJS → dist/
WORKDIR /app/apps/api
RUN DATABASE_URL="postgresql://build:build@localhost:5432/build" npx prisma generate
RUN npm run build

# =========================================================
# Stage 2: deps  📦  (production packages only)
# =========================================================
FROM node:22-alpine AS deps
WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY apps/mobile/package.json apps/mobile/

RUN --mount=type=cache,target=/root/.npm \
    npm ci -w apps/api --omit=dev --fetch-retries=5 --fetch-retry-maxtimeout=120000

# =========================================================
# Stage 3: runtime  🚀  (the small final image)
# =========================================================
FROM node:22-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app

# Production packages from stage 2
COPY --from=deps /app ./

# Compiled API from stage 1
COPY --from=build /app/apps/api/dist ./apps/api/dist

WORKDIR /app/apps/api

# Don't run as the all-powerful "root" user
USER node

EXPOSE 3000
CMD ["node", "dist/main.js"]

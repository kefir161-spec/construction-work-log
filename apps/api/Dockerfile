# ─────────────────────────────────────────────────────────────
# Dockerfile для backend (@journal/api).
# Контекст сборки — корень монорепозитория (см. docker-compose.yml).
# ─────────────────────────────────────────────────────────────
FROM node:22-slim AS base

# Prisma требует OpenSSL в runtime/генерации клиента.
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl \
  && rm -rf /var/lib/apt/lists/*

ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
RUN corepack enable

WORKDIR /app

# 1) Манифесты — для кэшируемой установки зависимостей.
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY packages/shared/package.json packages/shared/
COPY apps/api/package.json apps/api/

RUN pnpm install --frozen-lockfile

# 2) Исходный код.
COPY packages/shared packages/shared
COPY apps/api apps/api
COPY tsconfig.base.json ./

WORKDIR /app/apps/api

# 3) Генерация Prisma Client и сборка приложения.
RUN pnpm prisma generate
RUN pnpm build

EXPOSE 4000

# Применяем миграции, наполняем данными (идемпотентно) и запускаем сервер.
CMD ["sh", "-c", "pnpm prisma migrate deploy && pnpm exec prisma db seed && node dist/server.js"]

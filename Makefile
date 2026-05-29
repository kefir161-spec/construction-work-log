# Удобные команды для разработки (требуется make: Git Bash, WSL или chocolatey).
# На Windows без make используйте эквиваленты из package.json: pnpm run <script>

.PHONY: install dev dev-api dev-web build test lint format typecheck \
        docker-up docker-down docker-logs docker-build \
        db-migrate db-seed db-studio db-setup

install:
	pnpm install

dev:
	pnpm dev

dev-api:
	pnpm dev:api

dev-web:
	pnpm dev:web

build:
	pnpm build

test:
	pnpm test

lint:
	pnpm lint

format:
	pnpm format

typecheck:
	pnpm typecheck

docker-up:
	docker compose up --build -d

docker-down:
	docker compose down

docker-logs:
	docker compose logs -f

docker-build:
	docker compose build

db-migrate:
	pnpm prisma:migrate

db-seed:
	pnpm prisma:seed

db-studio:
	pnpm prisma:studio

db-setup:
	pnpm --filter @journal/api db:setup

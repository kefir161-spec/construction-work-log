# СтройЖурнал — журнал работ на строительном объекте

Внутренний веб-инструмент для прораба: учёт выполненных работ по дням, справочник видов работ, фильтрация и аналитика по исполнителям. Данные в **PostgreSQL**, frontend и backend связаны через REST API.

## Скриншоты

**Журнал работ** — KPI, фильтр периода, таблица записей, сводка по исполнителям:

![Журнал работ](docs/screenshots/01-journal.png)

**Детализация по исполнителю** — объём и виды работ при раскрытии строки:

![Сводка по исполнителю](docs/screenshots/03-performer-detail.png)

**Справочник видов работ** — предзаполненный список для журнала:

![Справочник видов работ](docs/screenshots/04-work-types.png)

## Стек

| Слой | Технологии | Почему |
|------|------------|--------|
| Monorepo | pnpm workspaces | Общие Zod-схемы и типы в `packages/shared` |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS v4 | Быстрый UI без тяжёлых UI-китов |
| Состояние | TanStack Query | Синхронизация с API, refetch после изменений |
| Формы | React Hook Form + Zod | Валидация на клиенте и сервере по одним правилам |
| Backend | Node.js, Fastify, TypeScript | Лёгкий REST API |
| БД | PostgreSQL, Prisma | Миграции, seed, типобезопасные запросы |
| Инфра | Docker Compose | Запуск одной командой |

## Соответствие тестовому заданию

### Минимум (обязательно)

| Требование | Реализация |
|------------|------------|
| Список записей: дата, вид работ, объём + единица, ФИО исполнителя | Таблица (desktop) / карточки (mobile) на главной странице |
| Сортировка или фильтрация по дате | Фильтр периода (календарь), сортировка «сначала новые / старые» |
| Форма добавления, валидация обязательных полей | Модальное окно, Zod + сообщения под полями |
| Сохранение в БД | PostgreSQL через Prisma |
| Удаление записи | С подтверждением |
| Frontend: React + TypeScript | `apps/web` |
| Данные не в памяти / не в файле | PostgreSQL |
| Взаимодействие через API | REST `apps/api` |

### Сверх минимума (бонус и дополнения)

| Требование | Реализация |
|------------|------------|
| Редактирование записи | Модальное окно, `PATCH /api/work-log/:id` |
| Справочник видов работ (выбор из списка, не свободный ввод) | Страница `/work-types`, CRUD; в журнале — только select |
| KPI и аналитика | Карточки: записей за период, исполнителей, видов работ, дата последней работы |
| Сводка по исполнителям | Блок «Объём работ по исполнителям» — раскрытие по ФИО с разбивкой по видам работ |
| Роль исполнителя | Бригадир / Работник / Подрядчик |
| ФИО: выбор из существующих или новый ввод | `datalist` + `GET /api/work-log/performers` |
| Период: календарь «с — по» | Выпадающий `DateRangePicker`, формат **дд.мм.гггг** |
| Docker Compose | `postgres` + `api` + `web` |
| Единая валидация | `packages/shared` (Zod) |
| Тесты | Vitest: backend (маршруты, валидация), frontend (схемы, даты) |

## Запуск

### Docker (рекомендуется)

Требования: Docker, Docker Compose.

```bash
cp .env.example .env
docker compose up --build -d
```

| Сервис | URL |
|--------|-----|
| Приложение | http://localhost:5173 |
| API | http://localhost:4000 |
| Health | http://localhost:4000/health |

При первом старте API применяет миграции и **seed** (8 видов работ, 6 записей журнала). Остановка: `docker compose down`.

### Локальная разработка

Требования: Node.js ≥ 20, pnpm ≥ 9, Docker (только для PostgreSQL).

```bash
pnpm install
docker compose up -d postgres

cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env

pnpm --filter @journal/api exec prisma migrate dev
pnpm prisma:seed

pnpm dev
```

Отдельно: `pnpm dev:api` (порт 4000), `pnpm dev:web` (порт 5173).

## Переменные окружения

**Корень** (Docker): скопировать `.env.example` → `.env` — `POSTGRES_*`, `API_PORT`, `WEB_PORT`, `VITE_API_URL`, `CORS_ORIGIN`.

**Локально:**
- `apps/api/.env` — `DATABASE_URL`, `PORT`, `CORS_ORIGIN`
- `apps/web/.env` — `VITE_API_URL=http://localhost:4000`

`VITE_API_URL` подставляется при **сборке** frontend — после изменения перезапустите dev или пересоберите образ `web`.

## API

### Health

| Метод | Путь |
|-------|------|
| GET | `/health` |

### Виды работ

| Метод | Путь |
|-------|------|
| GET | `/api/work-types` |
| POST | `/api/work-types` |
| PATCH | `/api/work-types/:id` |
| DELETE | `/api/work-types/:id` — 409, если вид используется в журнале |

### Журнал работ

| Метод | Путь |
|-------|------|
| GET | `/api/work-log` — список (фильтры, пагинация) |
| GET | `/api/work-log/stats` — KPI по фильтрам |
| GET | `/api/work-log/by-performer` — сводка по исполнителям |
| GET | `/api/work-log/performers` — уникальные ФИО для автодополнения |
| GET | `/api/work-log/:id` |
| POST | `/api/work-log` |
| PATCH | `/api/work-log/:id` |
| DELETE | `/api/work-log/:id` |

**Query для списка и аналитики:** `dateFrom`, `dateTo` (ГГГГ-ММ-ДД), `workTypeId`, `sortBy`, `sortOrder`, `page`, `limit`.

**Ошибки:** `{ "error": { "code", "message", "details?" } }` — коды `VALIDATION_ERROR` (400), `NOT_FOUND` (404), `CONFLICT` (409).

## Команды

| Команда | Описание |
|---------|----------|
| `pnpm install` | Зависимости |
| `pnpm dev` | API + Web |
| `pnpm build` | Production-сборка |
| `pnpm test` | Тесты |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | TypeScript |
| `pnpm prisma:seed` | Seed данных |
| `pnpm prisma:studio` | GUI для БД |
| `pnpm docker:up` | `docker compose up --build -d` |
| `pnpm docker:down` | Остановка контейнеров |

Makefile: `make docker-up`, `make dev`, `make test` и др.

## Структура проекта

```
apps/api          — Fastify, Prisma, REST
apps/web          — React, страницы журнала и справочника
packages/shared   — Zod-схемы, типы, коды ошибок
docker-compose.yml
```

## Типичные проблемы

| Проблема | Решение |
|----------|---------|
| `DATABASE_URL Required` | Создать `apps/api/.env` |
| Пустой UI | Проверить `/health`, `VITE_API_URL`, перезапустить web |
| CORS | `CORS_ORIGIN=*` или `http://localhost:5173` в api |
| Порт занят | Остановить старый процесс на 4000 / 5173 |
| Docker: API недоступен из браузера | `VITE_API_URL=http://localhost:4000`, не `http://api:4000` |

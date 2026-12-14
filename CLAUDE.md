# Nest CRM — правила для AI-агентів

Monorepo: `server/` (NestJS 11 + Prisma 6 + PostgreSQL), `client/` (React 19 + Vite + React Query + Tailwind 4).
У проді Nest роздає `client/dist`, API під префіксом `/api`.

## Команди
- server: `npm run start:dev`, `npm test`, `npx tsc --noEmit`, `npx prisma migrate dev --name <name>`
- client: `npm run dev` (проксі `/api` → :3000), `npm run lint`, `npm run build`

## Правила бекенду
- Модуль = `*.module.ts` + controller (лише HTTP) + service (уся логіка) + `dto/`.
- Кожне поле вхідного DTO має class-validator декоратор: `ValidationPipe` працює з `whitelist` + `forbidNonWhitelisted`.
- Списки: DTO наслідує `PaginationQueryDto`, `sortBy` — лише з білого списку (`@IsIn`), відповідь через `toPaginated()`.
- Ендпоінти захищені JWT за замовчуванням; публічні позначати `@Public()`, ролі — `@Roles()`.
- Не віддавати `passwordHash` (використовуй `select`).
- Зовнішні HTTP-виклики: таймаут, ретраї, зрозуміла помилка (див. `NbuService`).
- Зміни схеми — тільки через міграцію, ніколи `db push`.
- Нова бізнес-логіка = unit-тест у `*.spec.ts` поруч.

## Правила фронтенду
- Дані — лише через хуки в `src/api/hooks.ts`; після мутації інвалідовувати відповідні ключі.
- Форми — react-hook-form + zod, повідомлення українською.
- Фільтри списків тримати в URL (`useQueryParams`).

## Перевірка перед комітом
`server`: tsc + jest; `client`: lint + build. Не комітити `.env`.

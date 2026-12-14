---
description: Scaffold a NestJS CRUD module (DTOs, service, controller, spec) following CLAUDE.md rules
argument-hint: <entity name, e.g. "invoice">
---
Створи CRUD-модуль для сутності **$ARGUMENTS** у `server/src/`.

1. Додай модель у `server/prisma/schema.prisma` і запропонуй назву міграції (не запускай без підтвердження).
2. Створи `create-*.dto.ts`, `update-*.dto.ts` (PartialType), `query-*.dto.ts` (extends PaginationQueryDto, sortBy через @IsIn).
3. Service: findAll з фільтрами + `toPaginated`, findOne з 404, create, update, remove.
4. Controller лише делегує в service; `@ApiTags`, `@ApiBearerAuth`, `ParseIntPipe`; видалення — `@Roles(Role.ADMIN)`.
5. Зареєструй модуль в `app.module.ts`.
6. Напиши `*.service.spec.ts` для фільтрів і 404.
7. Запусти `npx tsc --noEmit` і `npm test` у `server/` та покажи результат.

import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';
/** Skips the global JWT guard (e.g. login, health, API-key endpoints). */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

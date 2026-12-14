import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Response } from 'express';

/** Maps known Prisma errors to proper HTTP status codes instead of a generic 500. */
@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  catch(err: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    const map: Record<string, [number, string]> = {
      P2002: [HttpStatus.CONFLICT, 'Unique constraint violation'],
      P2003: [HttpStatus.BAD_REQUEST, 'Related record does not exist'],
      P2025: [HttpStatus.NOT_FOUND, 'Record not found'],
    };
    const [statusCode, message] = map[err.code] ?? [HttpStatus.INTERNAL_SERVER_ERROR, 'Database error'];
    res.status(statusCode).json({ statusCode, message, code: err.code });
  }
}

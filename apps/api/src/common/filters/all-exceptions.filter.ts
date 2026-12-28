import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';

export interface ApiErrorResponse {
  statusCode: number;
  errorCode: string;
  message: string;
  details?: string[];
  timestamp: string;
  path: string;
}

interface PrismaKnownError {
  code: string;
  meta?: Record<string, unknown>;
  message: string;
}

function isPrismaKnownRequestError(error: unknown): error is PrismaKnownError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof (error as PrismaKnownError).code === 'string' &&
    (error as PrismaKnownError).code.startsWith('P')
  );
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let errorCode = 'INTERNAL_SERVER_ERROR';
    let message = 'Ha ocurrido un error interno en el servidor.';
    let details: string[] | undefined;

    // 1. Errores conocidos de Prisma
    if (isPrismaKnownRequestError(exception)) {
      if (exception.code === 'P2002') {
        statusCode = HttpStatus.CONFLICT;
        errorCode = 'RESOURCE_ALREADY_EXISTS';
        const target = Array.isArray(exception.meta?.target)
          ? exception.meta.target.join(', ')
          : undefined;
        message = target
          ? `Ya existe un registro con el mismo valor en: ${target}.`
          : 'El registro ya existe en la base de datos.';
      } else if (exception.code === 'P2025') {
        statusCode = HttpStatus.NOT_FOUND;
        errorCode = 'RESOURCE_NOT_FOUND';
        message = 'El recurso solicitado no fue encontrado.';
      } else {
        statusCode = HttpStatus.BAD_REQUEST;
        errorCode = `DATABASE_ERROR_${exception.code}`;
        message = 'Error al procesar la operación en la base de datos.';
      }
    }
    // 2. Excepciones HTTP de NestJS (incluye ValidationPipe)
    else if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
        errorCode = this.mapHttpStatusToCode(statusCode);
      } else if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        const resObj = exceptionResponse as Record<string, unknown>;

        if (Array.isArray(resObj.message)) {
          errorCode = 'VALIDATION_ERROR';
          message = 'Los datos enviados no son válidos.';
          details = resObj.message.map(String);
        } else {
          message = typeof resObj.message === 'string' ? resObj.message : exception.message;
          errorCode =
            typeof resObj.errorCode === 'string'
              ? resObj.errorCode
              : this.mapHttpStatusToCode(statusCode);
        }
      }
    }
    // 3. Errores inesperados
    else {
      this.logger.error(
        `Unhandled exception on ${request.method} ${request.url}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    const body: ApiErrorResponse = {
      statusCode,
      errorCode,
      message,
      ...(details ? { details } : {}),
      timestamp: new Date().toISOString(),
      path: request.url,
    };

    response.status(statusCode).json(body);
  }

  private mapHttpStatusToCode(status: number): string {
    switch (status) {
      case HttpStatus.BAD_REQUEST:
        return 'BAD_REQUEST';
      case HttpStatus.UNAUTHORIZED:
        return 'UNAUTHORIZED';
      case HttpStatus.FORBIDDEN:
        return 'FORBIDDEN';
      case HttpStatus.NOT_FOUND:
        return 'RESOURCE_NOT_FOUND';
      case HttpStatus.CONFLICT:
        return 'CONFLICT';
      default:
        return `HTTP_${status}`;
    }
  }
}

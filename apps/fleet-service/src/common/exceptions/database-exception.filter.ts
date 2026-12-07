import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';
import { QueryFailedError } from 'typeorm';
import { ErrorCodes } from './error-codes.js';

interface PostgresDriverError {
  code?: string;
  constraint?: string;
}

interface DatabaseErrorResponse {
  statusCode: number;
  error: string;
  message: string;
  errorCode: string;
}

@Catch(QueryFailedError)
export class DatabaseExceptionFilter implements ExceptionFilter<QueryFailedError> {
  private readonly logger = new Logger(DatabaseExceptionFilter.name);

  catch(exception: QueryFailedError, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const driverError = exception.driverError as PostgresDriverError;
    const payload = this.getResponse(driverError.code);

    const constraint = driverError.constraint
      ? `, constraint=${driverError.constraint}`
      : '';

    this.logger.error(
      `PostgreSQL query failed: SQLSTATE=${driverError.code ?? 'unknown'}${constraint}`,
    );

    response.status(payload.statusCode).json(payload);
  }

  private getResponse(code?: string): DatabaseErrorResponse {
    switch (code) {
      case '23503':
      case '23505':
        return {
          statusCode: HttpStatus.CONFLICT,
          error: 'Conflict',
          message: 'The operation conflicts with related records',
          errorCode: ErrorCodes.DATABASE_REFERENCE_CONFLICT,
        };

      case '23514':
        return {
          statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
          error: 'Unprocessable Entity',
          message: 'The provided data violates a database rule',
          errorCode: ErrorCodes.DATABASE_CHECK_CONSTRAINT_VIOLATION,
        };

      case '23502':
        return {
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          error: 'Internal Server Error',
          message: 'An unexpected database error occurred',
          errorCode: ErrorCodes.DATABASE_NOT_NULL_VIOLATION,
        };

      case '40P01':
        return {
          statusCode: HttpStatus.SERVICE_UNAVAILABLE,
          error: 'Service Unavailable',
          message:
            'The operation could not complete due to concurrent database activity',
          errorCode: ErrorCodes.DATABASE_DEADLOCK,
        };

      case '40001':
        return {
          statusCode: HttpStatus.SERVICE_UNAVAILABLE,
          error: 'Service Unavailable',
          message:
            'The operation could not complete due to a database serialization conflict',
          errorCode: ErrorCodes.DATABASE_SERIALIZATION_FAILURE,
        };

      default:
        return {
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          error: 'Internal Server Error',
          message: 'An unexpected database error occurred',
          errorCode: ErrorCodes.DATABASE_ERROR,
        };
    }
  }
}

import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';
import { QueryFailedError } from 'typeorm';
import { ErrorCodes, type ErrorCode } from './error-codes.js';

interface PostgresDriverError {
  code?: string;
  constraint?: string;
}

interface DatabaseErrorResponse {
  statusCode: number;
  error: string;
  message: string;
  errorCode: ErrorCode;
}

@Catch(QueryFailedError)
export class DatabaseExceptionFilter implements ExceptionFilter<QueryFailedError> {
  private readonly logger = new Logger(DatabaseExceptionFilter.name);

  catch(exception: QueryFailedError, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const driverError = exception.driverError as PostgresDriverError;
    const payload = this.getResponse(driverError);

    const constraint = driverError.constraint
      ? `, constraint=${driverError.constraint}`
      : '';

    this.logger.error(
      `PostgreSQL query failed: SQLSTATE=${driverError.code ?? 'unknown'}${constraint}`,
    );

    response.status(payload.statusCode).json(payload);
  }

  private getResponse(
    driverError: PostgresDriverError,
  ): DatabaseErrorResponse {
    switch (driverError.code) {
      case '23503':
        return {
          statusCode: HttpStatus.CONFLICT,
          error: 'Conflict',
          message: 'The operation conflicts with related records',
          errorCode: ErrorCodes.DATABASE_REFERENCE_CONFLICT,
        };

      case '23505':
        return this.getUniqueConstraintResponse(driverError.constraint);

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

  private getUniqueConstraintResponse(
    constraint?: string,
  ): DatabaseErrorResponse {
    switch (constraint) {
      case 'UQ_754b3d50a8cc64f7ad5c24f62b4':
        return {
          statusCode: HttpStatus.CONFLICT,
          error: 'Conflict',
          message: 'A driver with this license number already exists',
          errorCode: ErrorCodes.DRIVER_LICENSE_NUMBER_ALREADY_EXISTS,
        };

      case 'UQ_7efe158ba0ac7b54ffecbfe0a3a':
        return {
          statusCode: HttpStatus.CONFLICT,
          error: 'Conflict',
          message: 'A vehicle with this registration number already exists',
          errorCode: ErrorCodes.VEHICLE_REGISTRATION_ALREADY_EXISTS,
        };

      case 'UQ_vehicle_assignments_active_driver':
        return {
          statusCode: HttpStatus.CONFLICT,
          error: 'Conflict',
          message: 'The driver already has an active vehicle assignment',
          errorCode: ErrorCodes.DRIVER_HAS_ACTIVE_ASSIGNMENT,
        };

      case 'UQ_vehicle_assignments_active_vehicle':
        return {
          statusCode: HttpStatus.CONFLICT,
          error: 'Conflict',
          message: 'The vehicle already has an active driver assignment',
          errorCode: ErrorCodes.VEHICLE_HAS_ACTIVE_ASSIGNMENT,
        };

      default:
        return {
          statusCode: HttpStatus.CONFLICT,
          error: 'Conflict',
          message: 'A record with the provided unique value already exists',
          errorCode: ErrorCodes.DATABASE_UNIQUE_CONSTRAINT_VIOLATION,
        };
    }
  }
}

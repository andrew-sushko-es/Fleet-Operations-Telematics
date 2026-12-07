import type { ErrorCode } from './error-codes.js';
import {
  ConflictException,
  HttpStatus,
  NotFoundException,
} from '@nestjs/common';

export function conflictException(message: string, errorCode: ErrorCode) {
  return new ConflictException({
    statusCode: HttpStatus.CONFLICT,
    error: 'Conflict',
    message,
    errorCode,
  });
}

export function notFoundException(message: string, errorCode: ErrorCode) {
  return new NotFoundException({
    statusCode: HttpStatus.NOT_FOUND,
    error: 'Not Found',
    message,
    errorCode,
  });
}

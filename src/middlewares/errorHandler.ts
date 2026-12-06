/**
 * QA Sprint - Centralized Error Handler Middleware
 * Maps domain errors to HTTP responses following RFC 7807 (Problem Details).
 */

import { Request, Response, NextFunction } from 'express';
import {
  DomainError,
  NotFoundError,
  DuplicateIdError,
  InvalidReferenceError,
  ProjectInconsistencyError,
  InvalidStateTransitionError,
} from '../errors';

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction): void {
  // Handle known domain errors
  if (err instanceof DomainError) {
    const statusCode = getStatusCodeForDomainError(err);
    res.status(statusCode).json({
      code: err.code,
      message: err.message,
      details: err.details,
    });
    return;
  }

  // Handle JSON parsing errors (express body parser)
  if (err instanceof SyntaxError && 'status' in err && (err as any).status === 400 && 'body' in err) {
    res.status(400).json({
      code: 'VALIDATION_ERROR',
      message: 'Invalid JSON payload',
    });
    return;
  }

  // Handle unexpected errors - no stack trace, no internal details
  console.error('Unexpected error:', err);
  res.status(500).json({
    code: 'INTERNAL_ERROR',
    message: 'Internal server error',
  });
}

function getStatusCodeForDomainError(err: DomainError): number {
  switch (err.code) {
    case 'NOT_FOUND':
      return 404;
    case 'DUPLICATE_ID':
      return 409;
    case 'INVALID_REFERENCE':
      return 400;
    case 'PROJECT_INCONSISTENCY':
      return 409;
    case 'INVALID_STATE_TRANSITION':
      return 409;
    default:
      return 500;
  }
}
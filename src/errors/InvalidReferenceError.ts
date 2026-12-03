/**
 * QA Sprint - Domain Errors
 * Error thrown when a reference to another entity is invalid (does not exist or type mismatch).
 */

import { DomainError } from './DomainError';

export class InvalidReferenceError extends DomainError {
  public readonly referenceType: string;
  public readonly referenceId: string;
  public readonly reason: string;

  constructor(referenceType: string, referenceId: string, reason: string) {
    const code = 'INVALID_REFERENCE';
    const message = `Invalid ${referenceType} reference: '${referenceId}' - ${reason}`;
    const details = { referenceType, referenceId, reason };
    super(code, message, details);
    this.referenceType = referenceType;
    this.referenceId = referenceId;
    this.reason = reason;
  }
}
/**
 * QA Sprint - Domain Errors
 * Error thrown when an invalid state transition is attempted.
 */

import { DomainError } from './DomainError';

export class InvalidStateTransitionError extends DomainError {
  public readonly currentStatus: string;
  public readonly targetStatus: string;

  constructor(currentStatus: string, targetStatus: string) {
    const code = 'INVALID_STATE_TRANSITION';
    const message = `Invalid TestExecution status transition: '${currentStatus}' -> '${targetStatus}'`;
    const details = { currentStatus, targetStatus };
    super(code, message, details);
    this.currentStatus = currentStatus;
    this.targetStatus = targetStatus;
  }
}
/**
 * QA Sprint - Domain Errors
 * Error thrown when an entity is not found.
 */

import { DomainError } from './DomainError';

export class NotFoundError extends DomainError {
  public readonly entityType: string;
  public readonly entityId: string;

  constructor(entityType: string, entityId: string) {
    const code = 'NOT_FOUND';
    const message = `${entityType} with id '${entityId}' not found`;
    const details = { entityType, entityId };
    super(code, message, details);
    this.entityType = entityType;
    this.entityId = entityId;
  }
}
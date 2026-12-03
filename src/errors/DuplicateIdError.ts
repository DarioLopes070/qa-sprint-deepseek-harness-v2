/**
 * QA Sprint - Domain Errors
 * Error thrown when attempting to create an entity with an ID that already exists.
 */

import { DomainError } from './DomainError';

export class DuplicateIdError extends DomainError {
  public readonly entityType: string;
  public readonly entityId: string;

  constructor(entityType: string, entityId: string) {
    const code = 'DUPLICATE_ID';
    const message = `${entityType} with id '${entityId}' already exists`;
    const details = { entityType, entityId };
    super(code, message, details);
    this.entityType = entityType;
    this.entityId = entityId;
  }
}
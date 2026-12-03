/**
 * QA Sprint - Domain Errors
 * Error thrown when there is a project consistency violation (entities from different projects).
 */

import { DomainError } from './DomainError';

export class ProjectInconsistencyError extends DomainError {
  public readonly expectedProjectId: string;
  public readonly actualProjectId: string;
  public readonly entityType: string;
  public readonly entityId: string;

  constructor(entityType: string, entityId: string, expectedProjectId: string, actualProjectId: string) {
    const code = 'PROJECT_INCONSISTENCY';
    const message = `${entityType} '${entityId}' belongs to project '${actualProjectId}', expected '${expectedProjectId}'`;
    const details = { entityType, entityId, expectedProjectId, actualProjectId };
    super(code, message, details);
    this.entityType = entityType;
    this.entityId = entityId;
    this.expectedProjectId = expectedProjectId;
    this.actualProjectId = actualProjectId;
  }
}
/**
 * QA Sprint - Repositories
 * In-memory repository for Bug entities.
 */

import { InMemoryRepository } from './InMemoryRepository';
import { Bug } from '../types';

export class BugRepository extends InMemoryRepository<Bug> {
  protected get entityType(): string {
    return 'Bug';
  }

  findByProjectId(projectId: string): Bug[] {
    return this.findAll().filter((bug) => bug.projectId === projectId);
  }
}
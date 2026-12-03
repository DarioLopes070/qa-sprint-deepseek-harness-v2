/**
 * QA Sprint - Repositories
 * In-memory repository for Project entities.
 */

import { InMemoryRepository } from './InMemoryRepository';
import { Project } from '../types';

export class ProjectRepository extends InMemoryRepository<Project> {
  protected get entityType(): string {
    return 'Project';
  }
}
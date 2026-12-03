/**
 * QA Sprint - Repositories
 * In-memory repository for TestExecution entities.
 */

import { InMemoryRepository } from './InMemoryRepository';
import { TestExecution } from '../types';

export class TestExecutionRepository extends InMemoryRepository<TestExecution> {
  protected get entityType(): string {
    return 'TestExecution';
  }

  findByProjectId(projectId: string): TestExecution[] {
    return this.findAll().filter((te) => te.projectId === projectId);
  }
}
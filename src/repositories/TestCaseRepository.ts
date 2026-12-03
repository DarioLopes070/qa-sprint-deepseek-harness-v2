/**
 * QA Sprint - Repositories
 * In-memory repository for TestCase entities.
 */

import { InMemoryRepository } from './InMemoryRepository';
import { TestCase } from '../types';

export class TestCaseRepository extends InMemoryRepository<TestCase> {
  protected get entityType(): string {
    return 'TestCase';
  }

  findByProjectId(projectId: string): TestCase[] {
    return this.findAll().filter((tc) => tc.projectId === projectId);
  }
}
/**
 * QA Sprint - Repositories
 * In-memory repository for TestResult entities.
 */

import { InMemoryRepository } from './InMemoryRepository';
import { TestResult } from '../types';

export class TestResultRepository extends InMemoryRepository<TestResult> {
  protected get entityType(): string {
    return 'TestResult';
  }

  findByExecutionId(executionId: string): TestResult[] {
    return this.findAll().filter((tr) => tr.executionId === executionId);
  }

  findByTestCaseId(testCaseId: string): TestResult[] {
    return this.findAll().filter((tr) => tr.testCaseId === testCaseId);
  }
}
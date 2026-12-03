/**
 * QA Sprint - Services
 * Service for TestExecution entity operations.
 * Includes calculateAggregatedResult as an explicit, non-mutating operation.
 */

import {
  TestExecutionRepository,
  TestCaseRepository,
  ProjectRepository,
  TestResultRepository,
} from '../repositories';
import { TestExecution, TestExecutionStatus, AggregatedResult, TestResultStatus } from '../types';
import { NotFoundError, DuplicateIdError, InvalidReferenceError, ProjectInconsistencyError } from '../errors';

export class TestExecutionService {
  constructor(
    private readonly testExecutionRepo: TestExecutionRepository,
    private readonly testCaseRepo: TestCaseRepository,
    private readonly projectRepo: ProjectRepository,
    private readonly testResultRepo: TestResultRepository
  ) {}

  create(
    id: string,
    projectId: string,
    name: string,
    testCaseIds: string[],
    description?: string,
    environment?: string,
    aggregatedResult?: AggregatedResult
  ): TestExecution {
    // Validate project exists
    if (!this.projectRepo.exists(projectId)) {
      throw new InvalidReferenceError('Project', projectId, 'Project does not exist');
    }

    // Validate all test cases exist and belong to the same project
    for (const testCaseId of testCaseIds) {
      const testCase = this.testCaseRepo.findById(testCaseId);
      if (!testCase) {
        throw new InvalidReferenceError('TestCase', testCaseId, 'TestCase does not exist');
      }
      if (testCase.projectId !== projectId) {
        throw new ProjectInconsistencyError('TestCase', testCaseId, projectId, testCase.projectId);
      }
    }

    // Validate aggregatedResult if provided
    if (aggregatedResult !== undefined) {
      const validResults: AggregatedResult[] = ['PASS', 'FAIL', 'SKIP'];
      if (!validResults.includes(aggregatedResult)) {
        throw new InvalidReferenceError(
          'AggregatedResult',
          aggregatedResult,
          `Must be one of: ${validResults.join(', ')}`
        );
      }
    }

    const now = new Date();
    const execution: TestExecution = {
      id,
      projectId,
      name,
      description,
      status: 'PENDING',
      aggregatedResult, // undefined unless explicitly provided and valid
      environment,
      startedAt: undefined,
      completedAt: undefined,
      testCaseIds: [...testCaseIds], // copy array
      testResults: [], // empty initially, populated via TestResultService
      createdAt: now,
      updatedAt: now,
    };

    return this.testExecutionRepo.create(execution);
  }

  findById(id: string): TestExecution | undefined {
    return this.testExecutionRepo.findById(id);
  }

  findAll(): TestExecution[] {
    return this.testExecutionRepo.findAll();
  }

  findByProjectId(projectId: string): TestExecution[] {
    return this.testExecutionRepo.findByProjectId(projectId);
  }

  exists(id: string): boolean {
    return this.testExecutionRepo.exists(id);
  }

  /**
   * Calculates the aggregated result for a test execution based on its test results.
   * This is an explicit operation that does not mutate the execution or persist changes.
   *
   * Policy (Etapa 2A decision):
   * - Empty results list: SKIP
   * - Any FAIL: FAIL (fail-fast)
   * - All PASS: PASS
   * - PASS + SKIP (no FAIL): PASS
   * - Only SKIP: SKIP
   */
  calculateAggregatedResult(executionId: string): AggregatedResult {
    const execution = this.testExecutionRepo.findById(executionId);
    if (!execution) {
      throw new NotFoundError('TestExecution', executionId);
    }

    const results = this.testResultRepo.findByExecutionId(executionId);

    if (results.length === 0) {
      return 'SKIP';
    }

    for (const result of results) {
      if (result.result === 'FAIL') {
        return 'FAIL';
      }
    }

    // At this point, no FAIL results
    const hasPass = results.some((r) => r.result === 'PASS');
    if (hasPass) {
      return 'PASS';
    }

    // Only SKIP results
    return 'SKIP';
  }

  /**
   * Updates the execution status (for future state transitions).
   * Not implementing full state machine in Etapa 2A.
   */
  updateStatus(executionId: string, status: TestExecutionStatus): TestExecution {
    const execution = this.testExecutionRepo.findById(executionId);
    if (!execution) {
      throw new NotFoundError('TestExecution', executionId);
    }

    const updated: TestExecution = {
      ...execution,
      status,
      updatedAt: new Date(),
    };

    return updated;
  }
}
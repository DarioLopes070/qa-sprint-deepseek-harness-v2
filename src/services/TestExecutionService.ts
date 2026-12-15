/**
 * QA Sprint - Services
 * Service for TestExecution entity operations.
 * Includes calculateAggregatedResult as an explicit, non-mutating operation.
 * Implements state machine for TestExecution status transitions.
 */

import {
  TestExecutionRepository,
  TestCaseRepository,
  ProjectRepository,
  TestResultRepository,
} from '../repositories';
import { TestExecution, TestExecutionStatus, AggregatedResult, TestResultStatus, TestResult } from '../types';
import {
  NotFoundError,
  DuplicateIdError,
  InvalidReferenceError,
  ProjectInconsistencyError,
  InvalidStateTransitionError,
} from '../errors';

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

    // Validate all test cases exist, belong to the same project, and are not DEPRECATED
    for (const testCaseId of testCaseIds) {
      const testCase = this.testCaseRepo.findById(testCaseId);
      if (!testCase) {
        throw new InvalidReferenceError('TestCase', testCaseId, 'TestCase does not exist');
      }
      if (testCase.projectId !== projectId) {
        throw new ProjectInconsistencyError('TestCase', testCaseId, projectId, testCase.projectId);
      }
      // D11/D12: Block DEPRECATED test cases from being used in new executions
      if (testCase.status === 'DEPRECATED') {
        throw new InvalidReferenceError('TestCase', testCaseId, 'TestCase is DEPRECATED and cannot be used in new executions');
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
   * Validates if a status transition is allowed.
   * Allowed transitions:
   * - PENDING -> RUNNING
   * - RUNNING -> COMPLETED
   * All other transitions are rejected.
   */
  private validateTransition(currentStatus: TestExecutionStatus, targetStatus: TestExecutionStatus): void {
    const allowedTransitions: Record<TestExecutionStatus, TestExecutionStatus[]> = {
      PENDING: ['RUNNING'],
      RUNNING: ['COMPLETED'],
      COMPLETED: [],
    };

    const allowed = allowedTransitions[currentStatus] || [];
    if (!allowed.includes(targetStatus)) {
      throw new InvalidStateTransitionError(currentStatus, targetStatus);
    }
  }

  /**
   * Updates the execution status with state machine validation.
   * Persists the change via repository.
   */
  updateStatus(executionId: string, status: TestExecutionStatus): TestExecution {
    const execution = this.testExecutionRepo.findById(executionId);
    if (!execution) {
      throw new NotFoundError('TestExecution', executionId);
    }

    this.validateTransition(execution.status, status);

    const updated: TestExecution = {
      ...execution,
      status,
      updatedAt: new Date(),
    };

    return this.testExecutionRepo.update(executionId, updated);
  }

  /**
   * Starts a test execution.
   * Transitions: PENDING -> RUNNING
   * Sets startedAt if not already set.
   */
  start(executionId: string): TestExecution {
    const execution = this.testExecutionRepo.findById(executionId);
    if (!execution) {
      throw new NotFoundError('TestExecution', executionId);
    }

    if (execution.status !== 'PENDING') {
      throw new InvalidStateTransitionError(execution.status, 'RUNNING');
    }

    const updated: TestExecution = {
      ...execution,
      status: 'RUNNING',
      startedAt: execution.startedAt ?? new Date(),
      updatedAt: new Date(),
    };

    return this.testExecutionRepo.update(executionId, updated);
  }

  /**
   * Completes a test execution.
   * Transitions: RUNNING -> COMPLETED
   * Calculates aggregatedResult from TestResults.
   * Sets completedAt.
   */
  complete(executionId: string): TestExecution {
    const execution = this.testExecutionRepo.findById(executionId);
    if (!execution) {
      throw new NotFoundError('TestExecution', executionId);
    }

    if (execution.status !== 'RUNNING') {
      throw new InvalidStateTransitionError(execution.status, 'COMPLETED');
    }

    const results = this.testResultRepo.findByExecutionId(executionId);
    const aggregatedResult = this.calculateAggregatedResultFromResults(results);

    const updated: TestExecution = {
      ...execution,
      status: 'COMPLETED',
      aggregatedResult,
      completedAt: new Date(),
      updatedAt: new Date(),
    };

    return this.testExecutionRepo.update(executionId, updated);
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
    return this.calculateAggregatedResultFromResults(results);
  }

  /**
   * Internal helper to calculate aggregated result from a list of results.
   * Used by both calculateAggregatedResult (public) and complete (internal).
   */
  private calculateAggregatedResultFromResults(results: TestResult[]): AggregatedResult {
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
}
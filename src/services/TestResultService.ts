/**
 * QA Sprint - Services
 * Service for TestResult entity operations.
 * Synchronizes TestExecution.testResults as a cache representation.
 */

import {
  TestResultRepository,
  TestCaseRepository,
  TestExecutionRepository,
} from '../repositories';
import { TestResult, TestResultStatus, TestExecution } from '../types';
import { NotFoundError, DuplicateIdError, InvalidReferenceError, ProjectInconsistencyError, InvalidStateTransitionError } from '../errors';

export class TestResultService {
  constructor(
    private readonly testResultRepo: TestResultRepository,
    private readonly testCaseRepo: TestCaseRepository,
    private readonly testExecutionRepo: TestExecutionRepository
  ) {}

  create(
    id: string,
    testCaseId: string,
    executionId: string,
    testCaseVersion: number,
    result: TestResultStatus,
    errorMessage?: string,
    executionTimeMs?: number
  ): TestResult {
    // Validate test case exists
    const testCase = this.testCaseRepo.findById(testCaseId);
    if (!testCase) {
      throw new InvalidReferenceError('TestCase', testCaseId, 'TestCase does not exist');
    }

    // Validate execution exists
    const execution = this.testExecutionRepo.findById(executionId);
    if (!execution) {
      throw new InvalidReferenceError('TestExecution', executionId, 'TestExecution does not exist');
    }

    // Validate execution is not COMPLETED
    if (execution.status === 'COMPLETED') {
      throw new InvalidStateTransitionError(execution.status, 'COMPLETED');
    }

    // Validate test case and execution belong to same project
    if (testCase.projectId !== execution.projectId) {
      throw new ProjectInconsistencyError('TestCase', testCaseId, execution.projectId, testCase.projectId);
    }

    // Validate test case version matches
    if (testCase.version !== testCaseVersion) {
      throw new InvalidReferenceError(
        'TestCaseVersion',
        String(testCaseVersion),
        `TestCase current version is ${testCase.version}, provided ${testCaseVersion}`
      );
    }

    // Check for duplicate TestResult ID in execution's testResults array
    if (execution.testResults.some((tr) => tr.id === id)) {
      throw new DuplicateIdError('TestResult', id);
    }

    const now = new Date();
    const testResult: TestResult = {
      id,
      testCaseId,
      executionId,
      testCaseVersion,
      result,
      errorMessage,
      executedAt: now,
      executionTimeMs,
    };

    // Create TestResult in its repository first
    this.testResultRepo.create(testResult);

    // Synchronize TestExecution.testResults cache
    // Policy: TestResultRepository is the primary source; TestExecution.testResults is a synchronized cache
    const updatedExecution: TestExecution = {
      ...execution,
      testResults: [...execution.testResults, testResult],
      updatedAt: new Date(),
    };

    this.testExecutionRepo.update(executionId, updatedExecution);

    return testResult;
  }

  findById(id: string): TestResult | undefined {
    return this.testResultRepo.findById(id);
  }

  findAll(): TestResult[] {
    return this.testResultRepo.findAll();
  }

  findByExecutionId(executionId: string): TestResult[] {
    return this.testResultRepo.findByExecutionId(executionId);
  }

  findByTestCaseId(testCaseId: string): TestResult[] {
    return this.testResultRepo.findByTestCaseId(testCaseId);
  }

  exists(id: string): boolean {
    return this.testResultRepo.exists(id);
  }
}
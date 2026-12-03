/**
 * QA Sprint - Services
 * Service for TestResult entity operations.
 */

import {
  TestResultRepository,
  TestCaseRepository,
  TestExecutionRepository,
} from '../repositories';
import { TestResult, TestResultStatus } from '../types';
import { NotFoundError, DuplicateIdError, InvalidReferenceError, ProjectInconsistencyError } from '../errors';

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

    return this.testResultRepo.create(testResult);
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
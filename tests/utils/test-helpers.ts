/**
 * QA Sprint - Test Helpers
 * Shared fixtures and utilities for tests.
 */

import { Project, TestCase, TestExecution, TestResult, Bug, TestStep } from '../src/types';

export const createTestStep = (overrides: Partial<TestStep> = {}): TestStep => ({
  stepNumber: 1,
  action: 'Click button',
  expected: 'Button responds',
  ...overrides,
});

export const createProject = (overrides: Partial<Project> = {}): Project => ({
  id: 'proj-1',
  name: 'Test Project',
  description: 'A test project',
  status: 'ACTIVE',
  createdAt: new Date('2024-01-01T00:00:00.000Z'),
  updatedAt: new Date('2024-01-01T00:00:00.000Z'),
  ...overrides,
});

export const createTestCase = (overrides: Partial<TestCase> = {}): TestCase => ({
  id: 'tc-1',
  title: 'Test Case 1',
  description: 'A test case',
  projectId: 'proj-1',
  steps: [createTestStep()],
  expectedResult: 'Success',
  priority: 'MEDIUM',
  status: 'ACTIVE',
  version: 1,
  createdAt: new Date('2024-01-01T00:00:00.000Z'),
  updatedAt: new Date('2024-01-01T00:00:00.000Z'),
  ...overrides,
});

export const createTestExecution = (overrides: Partial<TestExecution> = {}): TestExecution => ({
  id: 'te-1',
  projectId: 'proj-1',
  name: 'Test Execution 1',
  description: 'A test execution',
  status: 'PENDING',
  testCaseIds: ['tc-1'],
  testResults: [],
  createdAt: new Date('2024-01-01T00:00:00.000Z'),
  updatedAt: new Date('2024-01-01T00:00:00.000Z'),
  ...overrides,
});

export const createTestResult = (overrides: Partial<TestResult> = {}): TestResult => ({
  id: 'tr-1',
  testCaseId: 'tc-1',
  executionId: 'te-1',
  testCaseVersion: 1,
  result: 'PASS',
  executedAt: new Date('2024-01-01T00:00:00.000Z'),
  ...overrides,
});

export const createBug = (overrides: Partial<Bug> = {}): Bug => ({
  id: 'bug-1',
  projectId: 'proj-1',
  title: 'Test Bug',
  description: 'A test bug',
  severity: 'MEDIUM',
  status: 'OPEN',
  createdAt: new Date('2024-01-01T00:00:00.000Z'),
  updatedAt: new Date('2024-01-01T00:00:00.000Z'),
  ...overrides,
});
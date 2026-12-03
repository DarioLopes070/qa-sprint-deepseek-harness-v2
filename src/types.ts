/**
 * QA Sprint MVP - Domain Types
 * TypeScript types for Project, TestCase, TestExecution, TestResult, and Bug
 */

// ============================================================================
// Literal Types (Enums)
// ============================================================================

export type ProjectStatus = 'ACTIVE' | 'ARCHIVED';
export type TestCaseStatus = 'ACTIVE' | 'DEPRECATED';
export type TestCasePriority = 'LOW' | 'MEDIUM' | 'HIGH';
export type TestExecutionStatus = 'PENDING' | 'RUNNING' | 'COMPLETED';
export type TestResultStatus = 'PASS' | 'FAIL' | 'SKIP';
export type AggregatedResult = 'PASS' | 'FAIL' | 'SKIP';
export type BugSeverity = 'LOW' | 'MEDIUM' | 'HIGH';
export type BugStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';

// ============================================================================
// Test Step Type
// ============================================================================

export interface TestStep {
  stepNumber: number;
  action: string;
  expected: string;
}

// ============================================================================
// Project Entity
// ============================================================================

export interface Project {
  id: string;
  name: string;
  description?: string;
  status: ProjectStatus;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================================================
// TestCase Entity
// ============================================================================

export interface TestCase {
  id: string;
  title: string;
  description?: string;
  projectId: string;
  steps: TestStep[];
  expectedResult: string;
  priority: TestCasePriority;
  status: TestCaseStatus;
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================================================
// TestExecution Entity
// ============================================================================

export interface TestExecution {
  id: string;
  projectId: string;
  name: string;
  description?: string;
  status: TestExecutionStatus;
  aggregatedResult?: AggregatedResult;
  environment?: string;
  startedAt?: Date;
  completedAt?: Date;
  testCaseIds: string[];
  testResults: TestResult[];
  createdAt: Date;
  updatedAt: Date;
}

// ============================================================================
// TestResult Entity (individual test result)
// ============================================================================

export interface TestResult {
  id: string;
  testCaseId: string;
  executionId: string;
  testCaseVersion: number;
  result: TestResultStatus;
  errorMessage?: string;
  executedAt: Date;
  executionTimeMs?: number;
}

// ============================================================================
// Bug Entity
// ============================================================================

export interface Bug {
  id: string;
  projectId: string;
  title: string;
  description: string;
  severity: BugSeverity;
  status: BugStatus;
  linkedTestExecutionId?: string;
  linkedTestCaseId?: string;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================================================
// Type Guards (for runtime validation if needed)
// ============================================================================

export function isProject(obj: unknown): obj is Project {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'id' in obj &&
    'name' in obj &&
    'status' in obj &&
    'createdAt' in obj &&
    'updatedAt' in obj
  );
}

export function isTestCase(obj: unknown): obj is TestCase {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'id' in obj &&
    'title' in obj &&
    'projectId' in obj &&
    'steps' in obj &&
    'expectedResult' in obj &&
    'priority' in obj &&
    'status' in obj &&
    'version' in obj &&
    'createdAt' in obj &&
    'updatedAt' in obj
  );
}

export function isTestExecution(obj: unknown): obj is TestExecution {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'id' in obj &&
    'projectId' in obj &&
    'name' in obj &&
    'status' in obj &&
    'testCaseIds' in obj &&
    'testResults' in obj &&
    'createdAt' in obj &&
    'updatedAt' in obj
  );
}

export function isTestResult(obj: unknown): obj is TestResult {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'id' in obj &&
    'testCaseId' in obj &&
    'executionId' in obj &&
    'testCaseVersion' in obj &&
    'result' in obj &&
    'executedAt' in obj
  );
}

export function isBug(obj: unknown): obj is Bug {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'id' in obj &&
    'projectId' in obj &&
    'title' in obj &&
    'description' in obj &&
    'severity' in obj &&
    'status' in obj &&
    'createdAt' in obj &&
    'updatedAt' in obj
  );
}
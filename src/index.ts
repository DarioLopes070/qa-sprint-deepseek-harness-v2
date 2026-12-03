/**
 * QA Sprint MVP - Entry Point
 * This is the main entry point for the QA Sprint MVP application.
 */

import {
  Project,
  TestCase,
  TestExecution,
  TestResult,
  Bug,
  ProjectStatus,
  TestCaseStatus,
  TestCasePriority,
  TestExecutionStatus,
  TestResultStatus,
  AggregatedResult,
  BugSeverity,
  BugStatus,
  TestStep
} from './types';

// Export all types for consumers
export {
  Project,
  TestCase,
  TestExecution,
  TestResult,
  Bug,
  ProjectStatus,
  TestCaseStatus,
  TestCasePriority,
  TestExecutionStatus,
  TestResultStatus,
  AggregatedResult,
  BugSeverity,
  BugStatus,
  TestStep
};

// Export domain errors
export {
  DomainError,
  NotFoundError,
  DuplicateIdError,
  InvalidReferenceError,
  ProjectInconsistencyError
} from './errors';

// Export repositories
export {
  Repository,
  InMemoryRepository,
  ProjectRepository,
  TestCaseRepository,
  TestExecutionRepository,
  TestResultRepository,
  BugRepository
} from './repositories';

// Export services
export {
  ProjectService,
  TestCaseService,
  TestExecutionService,
  TestResultService,
  BugService
} from './services';

// Simple startup message
console.log('QA Sprint MVP - TypeScript type definitions loaded successfully.');
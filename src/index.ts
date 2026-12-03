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

// Simple startup message
console.log('QA Sprint MVP - TypeScript type definitions loaded successfully.');
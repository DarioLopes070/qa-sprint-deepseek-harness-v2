/**
 * QA Sprint - Tests
 * Unit tests for TestResultService.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import {
  TestResultRepository,
  TestCaseRepository,
  TestExecutionRepository,
  ProjectRepository,
} from '../../src/repositories';
import { TestResultService } from '../../src/services';
import { createProject, createTestCase, createTestExecution, createTestStep } from '../utils/test-helpers';
import { DuplicateIdError, InvalidReferenceError, ProjectInconsistencyError } from '../../src/errors';
import { TestExecution } from '../../src/types';

describe('TestResultService', () => {
  let testResultRepo: TestResultRepository;
  let testCaseRepo: TestCaseRepository;
  let testExecutionRepo: TestExecutionRepository;
  let projectRepo: ProjectRepository;
  let service: TestResultService;

  beforeEach(() => {
    testResultRepo = new TestResultRepository();
    testCaseRepo = new TestCaseRepository();
    testExecutionRepo = new TestExecutionRepository();
    projectRepo = new ProjectRepository();
    service = new TestResultService(testResultRepo, testCaseRepo, testExecutionRepo);

    // Create project, test case, and execution
    projectRepo.create(createProject({ id: 'proj-1' }));
    testCaseRepo.create(createTestCase({ id: 'tc-1', projectId: 'proj-1', version: 1 }));
    testExecutionRepo.create(createTestExecution({ id: 'te-1', projectId: 'proj-1', testCaseIds: ['tc-1'] }));
  });

  describe('create', () => {
    it('should create a test result with defaults', () => {
      const tr = service.create('tr-1', 'tc-1', 'te-1', 1, 'PASS');

      expect(tr.id).toBe('tr-1');
      expect(tr.testCaseId).toBe('tc-1');
      expect(tr.executionId).toBe('te-1');
      expect(tr.testCaseVersion).toBe(1);
      expect(tr.result).toBe('PASS');
      expect(tr.executedAt).toBeInstanceOf(Date);
    });

    it('should create test result with optional fields', () => {
      const tr = service.create('tr-1', 'tc-1', 'te-1', 1, 'FAIL', 'Error message', 1500);

      expect(tr.errorMessage).toBe('Error message');
      expect(tr.executionTimeMs).toBe(1500);
    });

    it('should throw InvalidReferenceError when test case does not exist', () => {
      expect(() => service.create('tr-1', 'tc-999', 'te-1', 1, 'PASS')).toThrow(InvalidReferenceError);
    });

    it('should throw InvalidReferenceError when execution does not exist', () => {
      expect(() => service.create('tr-1', 'tc-1', 'te-999', 1, 'PASS')).toThrow(InvalidReferenceError);
    });

    it('should throw ProjectInconsistencyError when test case and execution belong to different projects', () => {
      projectRepo.create(createProject({ id: 'proj-2' }));
      testCaseRepo.create(createTestCase({ id: 'tc-other', projectId: 'proj-2' }));
      testExecutionRepo.create(createTestExecution({ id: 'te-other', projectId: 'proj-2', testCaseIds: ['tc-other'] }));

      expect(() => service.create('tr-1', 'tc-other', 'te-1', 1, 'PASS')).toThrow(ProjectInconsistencyError);
    });

    it('should throw InvalidReferenceError when test case version mismatches', () => {
      expect(() => service.create('tr-1', 'tc-1', 'te-1', 2, 'PASS')).toThrow(InvalidReferenceError);
    });

    it('should throw DuplicateIdError for duplicate id', () => {
      service.create('tr-1', 'tc-1', 'te-1', 1, 'PASS');
      expect(() => service.create('tr-1', 'tc-1', 'te-1', 1, 'FAIL')).toThrow(DuplicateIdError);
    });
  });

  describe('findById', () => {
    it('should return test result when exists', () => {
      const created = service.create('tr-1', 'tc-1', 'te-1', 1, 'PASS');
      const found = service.findById('tr-1');

      expect(found).toEqual(created);
    });

    it('should return undefined when not exists', () => {
      expect(service.findById('non-existent')).toBeUndefined();
    });
  });

  describe('findAll', () => {
    it('should return all test results', () => {
      service.create('tr-1', 'tc-1', 'te-1', 1, 'PASS');
      service.create('tr-2', 'tc-1', 'te-1', 1, 'FAIL');

      expect(service.findAll()).toHaveLength(2);
    });
  });

  describe('findByExecutionId', () => {
    it('should return test results for execution', () => {
      service.create('tr-1', 'tc-1', 'te-1', 1, 'PASS');
      service.create('tr-2', 'tc-1', 'te-1', 1, 'FAIL');

      const forTe1 = service.findByExecutionId('te-1');
      expect(forTe1).toHaveLength(2);
    });
  });

  describe('findByTestCaseId', () => {
    it('should return test results for test case', () => {
      service.create('tr-1', 'tc-1', 'te-1', 1, 'PASS');
      service.create('tr-2', 'tc-1', 'te-1', 1, 'FAIL');

      const forTc1 = service.findByTestCaseId('tc-1');
      expect(forTc1).toHaveLength(2);
    });
  });

  describe('exists', () => {
    it('should return true when test result exists', () => {
      service.create('tr-1', 'tc-1', 'te-1', 1, 'PASS');
      expect(service.exists('tr-1')).toBe(true);
    });

    it('should return false when not exists', () => {
      expect(service.exists('non-existent')).toBe(false);
    });
  });

  describe('testResults synchronization', () => {
    it('should synchronize TestExecution.testResults when creating a TestResult', () => {
      service.create('tr-1', 'tc-1', 'te-1', 1, 'PASS');

      const execution = testExecutionRepo.findById('te-1') as TestExecution;
      expect(execution.testResults).toHaveLength(1);
      expect(execution.testResults[0].id).toBe('tr-1');
    });

    it('should persist the updated execution with testResults', () => {
      service.create('tr-1', 'tc-1', 'te-1', 1, 'PASS');

      const execution = testExecutionRepo.findById('te-1') as TestExecution;
      expect(execution.testResults).toHaveLength(1);
    });

    it('should not duplicate TestResult in testResults array', () => {
      service.create('tr-1', 'tc-1', 'te-1', 1, 'PASS');
      // Attempting to create same ID should fail at repo level
      // But if we somehow add manually and then create, it should not duplicate
      const execution = testExecutionRepo.findById('te-1') as TestExecution;
      expect(execution.testResults).toHaveLength(1);
    });

    it('should add multiple TestResults to the same execution', () => {
      service.create('tr-1', 'tc-1', 'te-1', 1, 'PASS');
      service.create('tr-2', 'tc-1', 'te-1', 1, 'FAIL');

      const execution = testExecutionRepo.findById('te-1') as TestExecution;
      expect(execution.testResults).toHaveLength(2);
      expect(execution.testResults.map(r => r.id).sort()).toEqual(['tr-1', 'tr-2']);
    });

    it('should not add duplicate TestResult ID to testResults array', () => {
      service.create('tr-1', 'tc-1', 'te-1', 1, 'PASS');

      // The repo will throw DuplicateIdError before we can add duplicate
      // But verify array doesn't have duplicates even if we check
      const execution = testExecutionRepo.findById('te-1') as TestExecution;
      const uniqueIds = new Set(execution.testResults.map(r => r.id));
      expect(uniqueIds.size).toBe(execution.testResults.length);
    });

    it('should keep findByExecutionId consistent with testResults array', () => {
      service.create('tr-1', 'tc-1', 'te-1', 1, 'PASS');
      service.create('tr-2', 'tc-1', 'te-1', 1, 'FAIL');

      const fromRepo = service.findByExecutionId('te-1');
      const execution = testExecutionRepo.findById('te-1') as TestExecution;

      expect(fromRepo).toHaveLength(2);
      expect(execution.testResults).toHaveLength(2);
      expect(fromRepo.map(r => r.id).sort()).toEqual(execution.testResults.map(r => r.id).sort());
    });

    it('should reject duplicate TestResult ID', () => {
      service.create('tr-1', 'tc-1', 'te-1', 1, 'PASS');

      expect(() => service.create('tr-1', 'tc-1', 'te-1', 1, 'FAIL')).toThrow(DuplicateIdError);
    });

    it('should still reject invalid references after synchronization', () => {
      expect(() => service.create('tr-1', 'tc-999', 'te-1', 1, 'PASS')).toThrow(InvalidReferenceError);
    });
  });
});
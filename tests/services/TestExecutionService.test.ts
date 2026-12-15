/**
 * QA Sprint - Tests
 * Unit tests for TestExecutionService.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import {
  TestExecutionRepository,
  TestCaseRepository,
  ProjectRepository,
  TestResultRepository,
} from '../../src/repositories';
import { TestExecutionService } from '../../src/services';
import { createProject, createTestCase, createTestExecution, createTestStep } from '../utils/test-helpers';
import { DuplicateIdError, InvalidReferenceError, ProjectInconsistencyError, NotFoundError, InvalidStateTransitionError } from '../../src/errors';

describe('TestExecutionService', () => {
  let testExecutionRepo: TestExecutionRepository;
  let testCaseRepo: TestCaseRepository;
  let projectRepo: ProjectRepository;
  let testResultRepo: TestResultRepository;
  let service: TestExecutionService;

  beforeEach(() => {
    testExecutionRepo = new TestExecutionRepository();
    testCaseRepo = new TestCaseRepository();
    projectRepo = new ProjectRepository();
    testResultRepo = new TestResultRepository();
    service = new TestExecutionService(testExecutionRepo, testCaseRepo, projectRepo, testResultRepo);

    // Create project and test cases
    projectRepo.create(createProject({ id: 'proj-1' }));
    testCaseRepo.create(createTestCase({ id: 'tc-1', projectId: 'proj-1' }));
    testCaseRepo.create(createTestCase({ id: 'tc-2', projectId: 'proj-1' }));
  });

  describe('create', () => {
    it('should create a test execution with PENDING status', () => {
      const te = service.create('te-1', 'proj-1', 'Execution 1', ['tc-1']);

      expect(te.id).toBe('te-1');
      expect(te.projectId).toBe('proj-1');
      expect(te.name).toBe('Execution 1');
      expect(te.status).toBe('PENDING');
      expect(te.aggregatedResult).toBeUndefined();
      expect(te.testCaseIds).toEqual(['tc-1']);
      expect(te.testResults).toEqual([]);
    });

    it('should create with optional fields', () => {
      const te = service.create('te-1', 'proj-1', 'Execution 1', ['tc-1', 'tc-2'], 'Desc', 'env-1');

      expect(te.description).toBe('Desc');
      expect(te.environment).toBe('env-1');
    });

    it('should accept valid aggregatedResult in payload', () => {
      const te = service.create('te-1', 'proj-1', 'Execution 1', ['tc-1'], undefined, undefined, 'PASS');

      expect(te.aggregatedResult).toBe('PASS');
    });

    it('should reject invalid aggregatedResult in payload', () => {
      expect(() =>
        service.create('te-1', 'proj-1', 'Execution 1', ['tc-1'], undefined, undefined, 'INVALID' as any)
      ).toThrow(InvalidReferenceError);
    });

    it('should throw InvalidReferenceError when project does not exist', () => {
      expect(() => service.create('te-1', 'non-existent', 'Execution 1', ['tc-1'])).toThrow(
        InvalidReferenceError
      );
    });

    it('should throw InvalidReferenceError when test case does not exist', () => {
      expect(() => service.create('te-1', 'proj-1', 'Execution 1', ['tc-999'])).toThrow(
        InvalidReferenceError
      );
    });

    it('should throw ProjectInconsistencyError when test case belongs to different project', () => {
      projectRepo.create(createProject({ id: 'proj-2' }));
      testCaseRepo.create(createTestCase({ id: 'tc-other', projectId: 'proj-2' }));

      expect(() => service.create('te-1', 'proj-1', 'Execution 1', ['tc-other'])).toThrow(
        ProjectInconsistencyError
      );
    });

    it('should throw DuplicateIdError for duplicate id', () => {
      service.create('te-1', 'proj-1', 'Execution 1', ['tc-1']);
      expect(() => service.create('te-1', 'proj-1', 'Execution 2', ['tc-1'])).toThrow(
        DuplicateIdError
      );
    });

    it('should reject creation when test case is DEPRECATED', () => {
      testCaseRepo.create(createTestCase({ id: 'tc-deprecated', projectId: 'proj-1', status: 'DEPRECATED' }));

      expect(() => service.create('te-1', 'proj-1', 'Execution 1', ['tc-deprecated'])).toThrow(
        InvalidReferenceError
      );
    });

    it('should reject creation when any test case is DEPRECATED', () => {
      testCaseRepo.create(createTestCase({ id: 'tc-active', projectId: 'proj-1', status: 'ACTIVE' }));
      testCaseRepo.create(createTestCase({ id: 'tc-deprecated', projectId: 'proj-1', status: 'DEPRECATED' }));

      expect(() => service.create('te-1', 'proj-1', 'Execution 1', ['tc-active', 'tc-deprecated'])).toThrow(
        InvalidReferenceError
      );
    });
  });

  describe('findById', () => {
    it('should return test execution when exists', () => {
      const created = service.create('te-1', 'proj-1', 'Execution 1', ['tc-1']);
      const found = service.findById('te-1');

      expect(found).toEqual(created);
    });

    it('should return undefined when not exists', () => {
      expect(service.findById('non-existent')).toBeUndefined();
    });
  });

  describe('findAll', () => {
    it('should return all test executions', () => {
      service.create('te-1', 'proj-1', 'Execution 1', ['tc-1']);
      service.create('te-2', 'proj-1', 'Execution 2', ['tc-1']);

      expect(service.findAll()).toHaveLength(2);
    });
  });

  describe('findByProjectId', () => {
    it('should return test executions for project', () => {
      service.create('te-1', 'proj-1', 'Execution 1', ['tc-1']);
      service.create('te-2', 'proj-1', 'Execution 2', ['tc-1']);

      projectRepo.create(createProject({ id: 'proj-2' }));
      testCaseRepo.create(createTestCase({ id: 'tc-3', projectId: 'proj-2' }));
      service.create('te-3', 'proj-2', 'Execution 3', ['tc-3']);

      const proj1 = service.findByProjectId('proj-1');
      expect(proj1).toHaveLength(2);
    });
  });

  describe('exists', () => {
    it('should return true when test execution exists', () => {
      service.create('te-1', 'proj-1', 'Execution 1', ['tc-1']);
      expect(service.exists('te-1')).toBe(true);
    });

    it('should return false when not exists', () => {
      expect(service.exists('non-existent')).toBe(false);
    });
  });

  describe('calculateAggregatedResult', () => {
    it('should return SKIP for empty results', () => {
      service.create('te-1', 'proj-1', 'Execution 1', ['tc-1']);
      const result = service.calculateAggregatedResult('te-1');

      expect(result).toBe('SKIP');
    });

    it('should return FAIL when any result is FAIL', () => {
      service.create('te-1', 'proj-1', 'Execution 1', ['tc-1']);
      testResultRepo.create({
        id: 'tr-1',
        testCaseId: 'tc-1',
        executionId: 'te-1',
        testCaseVersion: 1,
        result: 'PASS',
        executedAt: new Date(),
      });
      testResultRepo.create({
        id: 'tr-2',
        testCaseId: 'tc-1',
        executionId: 'te-1',
        testCaseVersion: 1,
        result: 'FAIL',
        executedAt: new Date(),
      });

      const result = service.calculateAggregatedResult('te-1');
      expect(result).toBe('FAIL');
    });

    it('should return PASS when all results are PASS', () => {
      service.create('te-1', 'proj-1', 'Execution 1', ['tc-1']);
      testResultRepo.create({
        id: 'tr-1',
        testCaseId: 'tc-1',
        executionId: 'te-1',
        testCaseVersion: 1,
        result: 'PASS',
        executedAt: new Date(),
      });

      const result = service.calculateAggregatedResult('te-1');
      expect(result).toBe('PASS');
    });

    it('should return PASS when mix of PASS and SKIP (no FAIL)', () => {
      service.create('te-1', 'proj-1', 'Execution 1', ['tc-1']);
      testResultRepo.create({
        id: 'tr-1',
        testCaseId: 'tc-1',
        executionId: 'te-1',
        testCaseVersion: 1,
        result: 'PASS',
        executedAt: new Date(),
      });
      testResultRepo.create({
        id: 'tr-2',
        testCaseId: 'tc-1',
        executionId: 'te-1',
        testCaseVersion: 1,
        result: 'SKIP',
        executedAt: new Date(),
      });

      const result = service.calculateAggregatedResult('te-1');
      expect(result).toBe('PASS');
    });

    it('should return SKIP when only SKIP results', () => {
      service.create('te-1', 'proj-1', 'Execution 1', ['tc-1']);
      testResultRepo.create({
        id: 'tr-1',
        testCaseId: 'tc-1',
        executionId: 'te-1',
        testCaseVersion: 1,
        result: 'SKIP',
        executedAt: new Date(),
      });

      const result = service.calculateAggregatedResult('te-1');
      expect(result).toBe('SKIP');
    });

    it('should throw NotFoundError for non-existent execution', () => {
      expect(() => service.calculateAggregatedResult('non-existent')).toThrow(NotFoundError);
    });

    it('should not mutate execution status', () => {
      service.create('te-1', 'proj-1', 'Execution 1', ['tc-1']);
      testResultRepo.create({
        id: 'tr-1',
        testCaseId: 'tc-1',
        executionId: 'te-1',
        testCaseVersion: 1,
        result: 'FAIL',
        executedAt: new Date(),
      });

      service.calculateAggregatedResult('te-1');
      const execution = service.findById('te-1');

      expect(execution?.status).toBe('PENDING');
      expect(execution?.aggregatedResult).toBeUndefined();
    });
  });

  describe('updateStatus', () => {
    it('should return updated execution with new status', () => {
      service.create('te-1', 'proj-1', 'Execution 1', ['tc-1']);
      const updated = service.updateStatus('te-1', 'RUNNING');

      expect(updated.status).toBe('RUNNING');
      expect(updated.updatedAt).toBeInstanceOf(Date);
    });

    it('should persist the status change', () => {
      service.create('te-1', 'proj-1', 'Execution 1', ['tc-1']);
      service.updateStatus('te-1', 'RUNNING');

      const found = service.findById('te-1');
      expect(found?.status).toBe('RUNNING');
    });

    it('should update updatedAt timestamp', () => {
      service.create('te-1', 'proj-1', 'Execution 1', ['tc-1']);
      const originalUpdatedAt = service.findById('te-1')?.updatedAt;

      const updated = service.updateStatus('te-1', 'RUNNING');

      expect(updated.updatedAt.getTime()).toBeGreaterThanOrEqual(originalUpdatedAt!.getTime());
    });

    it('should throw NotFoundError for non-existent execution', () => {
      expect(() => service.updateStatus('non-existent', 'RUNNING')).toThrow(NotFoundError);
    });

    it('should reject invalid transition: PENDING -> COMPLETED', () => {
      service.create('te-1', 'proj-1', 'Execution 1', ['tc-1']);

      expect(() => service.updateStatus('te-1', 'COMPLETED')).toThrow(InvalidStateTransitionError);
    });

    it('should reject invalid transition: RUNNING -> PENDING', () => {
      service.create('te-1', 'proj-1', 'Execution 1', ['tc-1']);
      service.updateStatus('te-1', 'RUNNING');

      expect(() => service.updateStatus('te-1', 'PENDING')).toThrow(InvalidStateTransitionError);
    });

    it('should reject invalid transition from COMPLETED', () => {
      service.create('te-1', 'proj-1', 'Execution 1', ['tc-1']);
      testResultRepo.create({
        id: 'tr-1',
        testCaseId: 'tc-1',
        executionId: 'te-1',
        testCaseVersion: 1,
        result: 'PASS',
        executedAt: new Date(),
      });
      service.updateStatus('te-1', 'RUNNING');
      service.complete('te-1');

      expect(() => service.updateStatus('te-1', 'PENDING')).toThrow(InvalidStateTransitionError);
      expect(() => service.updateStatus('te-1', 'RUNNING')).toThrow(InvalidStateTransitionError);
      expect(() => service.updateStatus('te-1', 'COMPLETED')).toThrow(InvalidStateTransitionError);
    });

    it('should reject invalid status value', () => {
      service.create('te-1', 'proj-1', 'Execution 1', ['tc-1']);

      expect(() => service.updateStatus('te-1', 'INVALID' as any)).toThrow(InvalidStateTransitionError);
    });
  });

  describe('start', () => {
    it('should start a PENDING execution', () => {
      service.create('te-1', 'proj-1', 'Execution 1', ['tc-1']);

      const started = service.start('te-1');

      expect(started.status).toBe('RUNNING');
      expect(started.startedAt).toBeInstanceOf(Date);
    });

    it('should persist the start', () => {
      service.create('te-1', 'proj-1', 'Execution 1', ['tc-1']);
      service.start('te-1');

      const found = service.findById('te-1');
      expect(found?.status).toBe('RUNNING');
      expect(found?.startedAt).toBeInstanceOf(Date);
    });

    it('should set startedAt if not already set', () => {
      service.create('te-1', 'proj-1', 'Execution 1', ['tc-1']);

      const started = service.start('te-1');

      expect(started.startedAt).toBeInstanceOf(Date);
    });

    it('should not override existing startedAt', () => {
      const customStart = new Date('2024-01-01T10:00:00Z');
      service.create('te-1', 'proj-1', 'Execution 1', ['tc-1']);
      // Manually set startedAt via repo to simulate existing value
      testExecutionRepo.update('te-1', { ...service.findById('te-1')!, startedAt: customStart });

      const started = service.start('te-1');

      expect(started.startedAt).toEqual(customStart);
    });

    it('should reject start when not PENDING', () => {
      service.create('te-1', 'proj-1', 'Execution 1', ['tc-1']);
      service.updateStatus('te-1', 'RUNNING');

      expect(() => service.start('te-1')).toThrow(InvalidStateTransitionError);
    });

    it('should reject start on COMPLETED execution', () => {
      service.create('te-1', 'proj-1', 'Execution 1', ['tc-1']);
      testResultRepo.create({
        id: 'tr-1',
        testCaseId: 'tc-1',
        executionId: 'te-1',
        testCaseVersion: 1,
        result: 'PASS',
        executedAt: new Date(),
      });
      service.updateStatus('te-1', 'RUNNING');
      service.complete('te-1');

      expect(() => service.start('te-1')).toThrow(InvalidStateTransitionError);
    });

    it('should throw NotFoundError for non-existent execution', () => {
      expect(() => service.start('non-existent')).toThrow('TestExecution with id \'non-existent\' not found');
    });
  });

  describe('complete', () => {
    it('should complete a RUNNING execution', () => {
      service.create('te-1', 'proj-1', 'Execution 1', ['tc-1']);
      service.updateStatus('te-1', 'RUNNING');

      const completed = service.complete('te-1');

      expect(completed.status).toBe('COMPLETED');
      expect(completed.completedAt).toBeInstanceOf(Date);
      expect(completed.aggregatedResult).toBeDefined();
    });

    it('should persist the completion', () => {
      service.create('te-1', 'proj-1', 'Execution 1', ['tc-1']);
      service.updateStatus('te-1', 'RUNNING');
      service.complete('te-1');

      const found = service.findById('te-1');
      expect(found?.status).toBe('COMPLETED');
      expect(found?.completedAt).toBeInstanceOf(Date);
      expect(found?.aggregatedResult).toBeDefined();
    });

    it('should calculate and persist aggregatedResult', () => {
      service.create('te-1', 'proj-1', 'Execution 1', ['tc-1']);
      service.updateStatus('te-1', 'RUNNING');
      testResultRepo.create({
        id: 'tr-1',
        testCaseId: 'tc-1',
        executionId: 'te-1',
        testCaseVersion: 1,
        result: 'PASS',
        executedAt: new Date(),
      });

      const completed = service.complete('te-1');

      expect(completed.aggregatedResult).toBe('PASS');
    });

    it('should reject complete when not RUNNING (PENDING)', () => {
      service.create('te-1', 'proj-1', 'Execution 1', ['tc-1']);

      expect(() => service.complete('te-1')).toThrow(InvalidStateTransitionError);
    });

    it('should reject complete on PENDING execution', () => {
      service.create('te-1', 'proj-1', 'Execution 1', ['tc-1']);

      expect(() => service.complete('te-1')).toThrow(InvalidStateTransitionError);
    });

    it('should reject complete on COMPLETED execution', () => {
      service.create('te-1', 'proj-1', 'Execution 1', ['tc-1']);
      testResultRepo.create({
        id: 'tr-1',
        testCaseId: 'tc-1',
        executionId: 'te-1',
        testCaseVersion: 1,
        result: 'PASS',
        executedAt: new Date(),
      });
      service.updateStatus('te-1', 'RUNNING');
      service.complete('te-1');

      expect(() => service.complete('te-1')).toThrow(InvalidStateTransitionError);
    });

    it('should throw NotFoundError for non-existent execution', () => {
      expect(() => service.complete('non-existent')).toThrow('TestExecution with id \'non-existent\' not found');
    });

    it('should set completedAt timestamp', () => {
      service.create('te-1', 'proj-1', 'Execution 1', ['tc-1']);
      service.updateStatus('te-1', 'RUNNING');

      const completed = service.complete('te-1');

      expect(completed.completedAt).toBeInstanceOf(Date);
    });
  });
});
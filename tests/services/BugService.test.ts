/**
 * QA Sprint - Tests
 * Unit tests for BugService.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import {
  BugRepository,
  ProjectRepository,
  TestCaseRepository,
  TestExecutionRepository,
} from '../../src/repositories';
import { BugService } from '../../src/services';
import { createProject, createTestCase, createTestExecution, createTestStep } from '../utils/test-helpers';
import { DuplicateIdError, InvalidReferenceError, ProjectInconsistencyError } from '../../src/errors';

describe('BugService', () => {
  let bugRepo: BugRepository;
  let projectRepo: ProjectRepository;
  let testCaseRepo: TestCaseRepository;
  let testExecutionRepo: TestExecutionRepository;
  let service: BugService;

  beforeEach(() => {
    bugRepo = new BugRepository();
    projectRepo = new ProjectRepository();
    testCaseRepo = new TestCaseRepository();
    testExecutionRepo = new TestExecutionRepository();
    service = new BugService(bugRepo, projectRepo, testCaseRepo, testExecutionRepo);

    // Create project, test case, and execution
    projectRepo.create(createProject({ id: 'proj-1' }));
    testCaseRepo.create(createTestCase({ id: 'tc-1', projectId: 'proj-1' }));
    testExecutionRepo.create(createTestExecution({ id: 'te-1', projectId: 'proj-1', testCaseIds: ['tc-1'] }));
  });

  describe('create', () => {
    it('should create a bug with defaults', () => {
      const bug = service.create('bug-1', 'proj-1', 'Test Bug', 'Description');

      expect(bug.id).toBe('bug-1');
      expect(bug.projectId).toBe('proj-1');
      expect(bug.title).toBe('Test Bug');
      expect(bug.description).toBe('Description');
      expect(bug.severity).toBe('MEDIUM');
      expect(bug.status).toBe('OPEN');
      expect(bug.linkedTestCaseId).toBeUndefined();
      expect(bug.linkedTestExecutionId).toBeUndefined();
    });

    it('should create bug with custom values', () => {
      const bug = service.create(
        'bug-1',
        'proj-1',
        'Test Bug',
        'Description',
        'HIGH',
        'IN_PROGRESS',
        'tc-1',
        'te-1'
      );

      expect(bug.severity).toBe('HIGH');
      expect(bug.status).toBe('IN_PROGRESS');
      expect(bug.linkedTestCaseId).toBe('tc-1');
      expect(bug.linkedTestExecutionId).toBe('te-1');
    });

    it('should throw InvalidReferenceError when project does not exist', () => {
      expect(() => service.create('bug-1', 'non-existent', 'Bug', 'Desc')).toThrow(InvalidReferenceError);
    });

    it('should throw InvalidReferenceError when linked test case does not exist', () => {
      expect(() =>
        service.create('bug-1', 'proj-1', 'Bug', 'Desc', 'MEDIUM', 'OPEN', 'tc-999')
      ).toThrow(InvalidReferenceError);
    });

    it('should throw ProjectInconsistencyError when linked test case belongs to different project', () => {
      projectRepo.create(createProject({ id: 'proj-2' }));
      testCaseRepo.create(createTestCase({ id: 'tc-other', projectId: 'proj-2' }));

      expect(() =>
        service.create('bug-1', 'proj-1', 'Bug', 'Desc', 'MEDIUM', 'OPEN', 'tc-other')
      ).toThrow(ProjectInconsistencyError);
    });

    it('should throw InvalidReferenceError when linked test execution does not exist', () => {
      expect(() =>
        service.create('bug-1', 'proj-1', 'Bug', 'Desc', 'MEDIUM', 'OPEN', undefined, 'te-999')
      ).toThrow(InvalidReferenceError);
    });

    it('should throw ProjectInconsistencyError when linked test execution belongs to different project', () => {
      projectRepo.create(createProject({ id: 'proj-2' }));
      testExecutionRepo.create(createTestExecution({ id: 'te-other', projectId: 'proj-2', testCaseIds: [] }));

      expect(() =>
        service.create('bug-1', 'proj-1', 'Bug', 'Desc', 'MEDIUM', 'OPEN', undefined, 'te-other')
      ).toThrow(ProjectInconsistencyError);
    });

    it('should throw DuplicateIdError for duplicate id', () => {
      service.create('bug-1', 'proj-1', 'Bug', 'Desc');
      expect(() => service.create('bug-1', 'proj-1', 'Another', 'Desc')).toThrow(DuplicateIdError);
    });
  });

  describe('findById', () => {
    it('should return bug when exists', () => {
      const created = service.create('bug-1', 'proj-1', 'Bug', 'Desc');
      const found = service.findById('bug-1');

      expect(found).toEqual(created);
    });

    it('should return undefined when not exists', () => {
      expect(service.findById('non-existent')).toBeUndefined();
    });
  });

  describe('findAll', () => {
    it('should return all bugs', () => {
      service.create('bug-1', 'proj-1', 'Bug 1', 'Desc');
      service.create('bug-2', 'proj-1', 'Bug 2', 'Desc');

      expect(service.findAll()).toHaveLength(2);
    });
  });

  describe('findByProjectId', () => {
    it('should return bugs for project', () => {
      service.create('bug-1', 'proj-1', 'Bug 1', 'Desc');
      service.create('bug-2', 'proj-1', 'Bug 2', 'Desc');

      projectRepo.create(createProject({ id: 'proj-2' }));
      service.create('bug-3', 'proj-2', 'Bug 3', 'Desc');

      const proj1 = service.findByProjectId('proj-1');
      expect(proj1).toHaveLength(2);
    });
  });

  describe('exists', () => {
    it('should return true when bug exists', () => {
      service.create('bug-1', 'proj-1', 'Bug', 'Desc');
      expect(service.exists('bug-1')).toBe(true);
    });

    it('should return false when not exists', () => {
      expect(service.exists('non-existent')).toBe(false);
    });
  });
});
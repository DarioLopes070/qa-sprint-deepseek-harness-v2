/**
 * QA Sprint - Tests
 * Unit tests for TestCaseService.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { TestCaseRepository, ProjectRepository } from '../../src/repositories';
import { TestCaseService } from '../../src/services';
import { createProject, createTestCase, createTestStep } from '../utils/test-helpers';
import { DuplicateIdError, InvalidReferenceError } from '../../src/errors';

describe('TestCaseService', () => {
  let testCaseRepo: TestCaseRepository;
  let projectRepo: ProjectRepository;
  let service: TestCaseService;

  beforeEach(() => {
    testCaseRepo = new TestCaseRepository();
    projectRepo = new ProjectRepository();
    service = new TestCaseService(testCaseRepo, projectRepo);

    // Create a project for test cases
    projectRepo.create(createProject({ id: 'proj-1' }));
  });

  describe('create', () => {
    it('should create a test case with defaults', () => {
      const tc = service.create('tc-1', 'Test Case', 'proj-1', [createTestStep()], 'Success');

      expect(tc.id).toBe('tc-1');
      expect(tc.title).toBe('Test Case');
      expect(tc.projectId).toBe('proj-1');
      expect(tc.priority).toBe('MEDIUM');
      expect(tc.status).toBe('ACTIVE');
      expect(tc.version).toBe(1);
      expect(tc.steps).toHaveLength(1);
    });

    it('should create test case with custom values', () => {
      const tc = service.create(
        'tc-1',
        'Test Case',
        'proj-1',
        [createTestStep()],
        'Success',
        'HIGH',
        'Description',
        'ACTIVE',
        2
      );

      expect(tc.priority).toBe('HIGH');
      expect(tc.description).toBe('Description');
      expect(tc.version).toBe(2);
    });

    it('should throw InvalidReferenceError when project does not exist', () => {
      expect(() =>
        service.create('tc-1', 'Test Case', 'non-existent', [createTestStep()], 'Success')
      ).toThrow(InvalidReferenceError);
    });

    it('should throw DuplicateIdError for duplicate id', () => {
      service.create('tc-1', 'Test Case', 'proj-1', [createTestStep()], 'Success');
      expect(() =>
        service.create('tc-1', 'Another', 'proj-1', [createTestStep()], 'Success')
      ).toThrow(DuplicateIdError);
    });
  });

  describe('findById', () => {
    it('should return test case when exists', () => {
      const created = service.create('tc-1', 'Test Case', 'proj-1', [createTestStep()], 'Success');
      const found = service.findById('tc-1');

      expect(found).toEqual(created);
    });

    it('should return undefined when not exists', () => {
      expect(service.findById('non-existent')).toBeUndefined();
    });
  });

  describe('findAll', () => {
    it('should return all test cases', () => {
      service.create('tc-1', 'Test Case 1', 'proj-1', [createTestStep()], 'Success');
      service.create('tc-2', 'Test Case 2', 'proj-1', [createTestStep()], 'Success');

      expect(service.findAll()).toHaveLength(2);
    });
  });

  describe('findByProjectId', () => {
    it('should return test cases for project', () => {
      service.create('tc-1', 'Test Case 1', 'proj-1', [createTestStep()], 'Success');
      service.create('tc-2', 'Test Case 2', 'proj-1', [createTestStep()], 'Success');

      // Add a second project and test case
      projectRepo.create(createProject({ id: 'proj-2' }));
      service.create('tc-3', 'Test Case 3', 'proj-2', [createTestStep()], 'Success');

      const proj1 = service.findByProjectId('proj-1');
      expect(proj1).toHaveLength(2);
      expect(proj1.every((tc) => tc.projectId === 'proj-1')).toBe(true);
    });
  });

  describe('exists', () => {
    it('should return true when test case exists', () => {
      service.create('tc-1', 'Test Case', 'proj-1', [createTestStep()], 'Success');
      expect(service.exists('tc-1')).toBe(true);
    });

    it('should return false when not exists', () => {
      expect(service.exists('non-existent')).toBe(false);
    });
  });
});
/**
 * QA Sprint - Tests
 * Unit tests for TestCaseService.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { TestCaseRepository, ProjectRepository } from '../../src/repositories';
import { TestCaseService } from '../../src/services';
import { createProject, createTestCase, createTestStep } from '../utils/test-helpers';
import { DuplicateIdError, InvalidReferenceError, NotFoundError, InvalidStateTransitionError } from '../../src/errors';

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

  describe('update', () => {
    let created: any;

    beforeEach(() => {
      const tc = service.create('tc-1', 'Test Case', 'proj-1', [createTestStep()], 'Success');
      created = tc;
    });

    it('should update title', () => {
      const updated = service.update('tc-1', { title: 'Updated Title' });

      expect(updated.title).toBe('Updated Title');
      expect(updated.description).toBeUndefined();
      expect(updated.steps).toEqual([{ stepNumber: 1, action: 'Click button', expected: 'Button responds' }]);
      expect(updated.expectedResult).toBe('Success');
      expect(updated.priority).toBe('MEDIUM');
      expect(updated.status).toBe('ACTIVE');
      expect(updated.version).toBe(2);
      expect(updated.updatedAt).toBeInstanceOf(Date);
      expect(updated.updatedAt.getTime()).toBeGreaterThanOrEqual(new Date().getTime() - 1000);
    });

    it('should update description', () => {
      const updated = service.update('tc-1', { description: 'New description' });

      expect(updated.description).toBe('New description');
      expect(updated.version).toBe(2);
    });

    it('should update steps', () => {
      const updated = service.update('tc-1', {
        steps: [
          { stepNumber: 1, action: 'new step 1', expected: 'expected 1' },
          { stepNumber: 2, action: 'new step 2', expected: 'expected 2' },
        ],
      });

      expect(updated.steps).toHaveLength(2);
      expect(updated.steps[0].action).toBe('new step 1');
      expect(updated.version).toBe(2);
    });

    it('should update expectedResult', () => {
      const updated = service.update('tc-1', { expectedResult: 'New expected result' });

      expect(updated.expectedResult).toBe('New expected result');
      expect(updated.version).toBe(2);
    });

    it('should update priority', () => {
      const updated = service.update('tc-1', { priority: 'HIGH' });

      expect(updated.priority).toBe('HIGH');
      expect(updated.version).toBe(2);
    });

    it('should update status and not increment version', () => {
      const updated = service.update('tc-1', { status: 'DEPRECATED' });

      expect(updated.status).toBe('DEPRECATED');
      expect(updated.version).toBe(1);
    });

    it('should update multiple fields at once', () => {
      const updated = service.update('tc-1', {
        title: 'New Title',
        description: 'New description',
        priority: 'HIGH',
      });

      expect(updated.title).toBe('New Title');
      expect(updated.description).toBe('New description');
      expect(updated.priority).toBe('HIGH');
      expect(updated.version).toBe(2);
    });

    it('should throw NotFoundError for non-existent test case', () => {
      expect(() => service.update('non-existent', { title: 'New Title' })).toThrow(NotFoundError);
    });

    it('should reject update with immutable id field', () => {
      expect(() => service.update('tc-1', { id: 'tc-2' })).toThrow('Field "id" is immutable');
    });

    it('should reject update with projectId', () => {
      expect(() => service.update('tc-1', { projectId: 'proj-2' })).toThrow('Field "projectId" is immutable');
    });

    it('should reject update with createdAt', () => {
      expect(() => service.update('tc-1', { createdAt: new Date() })).toThrow('Field "createdAt" is immutable');
    });

    it('should reject update with updatedAt', () => {
      expect(() => service.update('tc-1', { updatedAt: new Date() })).toThrow('Field "updatedAt" is immutable');
    });

    it('should reject update with invalid version', () => {
      expect(() => service.update('tc-1', { version: 0 })).toThrow('Field "version" must be a positive integer');
      expect(() => service.update('tc-1', { version: -1 })).toThrow('Field "version" must be a positive integer');
      expect(() => service.update('tc-1', { version: 'invalid' })).toThrow('Field "version" must be a positive integer');
    });

    it('should reject update with invalid version number', () => {
      const tc = service.create('tc-2', 'Test Case 2', 'proj-1', [createTestStep()], 'Success');
      expect(() => service.update('tc-2', { version: tc.version + 2 })).toThrow('Field "version" does not match expected version');
    });

    it('should reject update with invalid status', () => {
      expect(() => service.update('tc-1', { status: 'INVALID' })).toThrow('Field "status" must be one of: ACTIVE, DEPRECATED');
    });

    it('should reject update with unknown fields', () => {
      expect(() => service.update('tc-1', { unknownField: 'value' })).toThrow('Unknown fields: unknownField');
    });

    it('should reject empty body', () => {
      expect(() => service.update('tc-1', {})).toThrow('Request body cannot be empty');
    });

    it('should update updatedAt timestamp', () => {
      const originalUpdatedAt = service.findById('tc-1')?.updatedAt;
      const updated = service.update('tc-1', { title: 'New Title' });

      expect(updated.updatedAt).toBeInstanceOf(Date);
      expect(updated.updatedAt.getTime()).toBeGreaterThanOrEqual(new Date().getTime() - 1000);
    });
  });

  describe('updateStatus', () => {
    beforeEach(() => {
      service.create('tc-1', 'Test Case', 'proj-1', [createTestStep()], 'Success');
    });

    it('should update status from ACTIVE to DEPRECATED', () => {
      const updated = service.updateStatus('tc-1', 'DEPRECATED');

      expect(updated.status).toBe('DEPRECATED');
      expect(updated.version).toBe(1); // version should not increment for status-only change
      expect(updated.updatedAt).toBeInstanceOf(Date);
    });

    it('should reject transition from DEPRECATED to ACTIVE', () => {
      service.updateStatus('tc-1', 'DEPRECATED');
      expect(() => service.updateStatus('tc-1', 'ACTIVE')).toThrow('Invalid state transition');
    });

    it('should reject invalid status', () => {
      expect(() => service.updateStatus('tc-1', 'INVALID')).toThrow('Field "status" must be one of: ACTIVE, DEPRECATED');
    });

    it('should return existing when status is the same', () => {
      const result = service.updateStatus('tc-1', 'ACTIVE');
      expect(result).toEqual(service.findById('tc-1'));
    });

    it('should update updatedAt timestamp', () => {
      const original = service.findById('tc-1');
      const originalUpdatedAt = original?.updatedAt;

      // Small delay to ensure timestamp difference
      const updated = service.updateStatus('tc-1', 'DEPRECATED');
      expect(updated.updatedAt.getTime()).toBeGreaterThanOrEqual(new Date().getTime() - 1000);
    });

    it('should throw NotFoundError for non-existent test case', () => {
      expect(() => service.updateStatus('non-existent', 'DEPRECATED')).toThrow('TestCase with id \'non-existent\' not found');
    });
  });

  describe('update - version behavior', () => {
    it('should increment version on semantic change', () => {
      service.create('tc-1', 'Test Case', 'proj-1', [createTestStep()], 'Success');
      const updated = service.update('tc-1', { title: 'New Title' });
      expect(service.findById('tc-1')?.version).toBe(2);
    });

    it('should not increment version on status-only change', () => {
      service.create('tc-1', 'Test Case', 'proj-1', [createTestStep()], 'Success');
      service.update('tc-1', { status: 'DEPRECATED' });
      expect(service.findById('tc-1')?.version).toBe(1);
    });

    it('should increment version when status changes with other fields', () => {
      service.create('tc-1', 'Test Case', 'proj-1', [createTestStep()], 'Success');
      service.update('tc-1', { title: 'New Title', status: 'DEPRECATED' });
      expect(service.findById('tc-1')?.version).toBe(2);
    });

    it('should preserve version on status-only change to DEPRECATED', () => {
      service.create('tc-1', 'Test Case', 'proj-1', [createTestStep()], 'Success');
      service.update('tc-1', { status: 'DEPRECATED' });
      expect(service.findById('tc-1')?.version).toBe(1);
    });
  });
});
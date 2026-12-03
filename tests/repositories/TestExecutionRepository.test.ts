/**
 * QA Sprint - Tests
 * Unit tests for TestExecutionRepository.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { TestExecutionRepository } from '../../src/repositories';
import { createTestExecution } from '../utils/test-helpers';

describe('TestExecutionRepository', () => {
  let repo: TestExecutionRepository;

  beforeEach(() => {
    repo = new TestExecutionRepository();
  });

  describe('create', () => {
    it('should create and store a test execution', () => {
      const te = createTestExecution({ id: 'te-1' });
      const created = repo.create(te);

      expect(created).toEqual(te);
      expect(repo.findById('te-1')).toEqual(te);
    });

    it('should throw DuplicateIdError for duplicate id', () => {
      const te = createTestExecution({ id: 'te-1' });
      repo.create(te);

      expect(() => repo.create(te)).toThrow('TestExecution with id \'te-1\' already exists');
    });
  });

  describe('findById', () => {
    it('should return test execution when exists', () => {
      const te = createTestExecution({ id: 'te-1' });
      repo.create(te);

      expect(repo.findById('te-1')).toEqual(te);
    });

    it('should return undefined when not exists', () => {
      expect(repo.findById('non-existent')).toBeUndefined();
    });
  });

  describe('findAll', () => {
    it('should return all test executions', () => {
      repo.create(createTestExecution({ id: 'te-1' }));
      repo.create(createTestExecution({ id: 'te-2' }));

      expect(repo.findAll()).toHaveLength(2);
    });
  });

  describe('findByProjectId', () => {
    it('should return test executions for project', () => {
      repo.create(createTestExecution({ id: 'te-1', projectId: 'proj-1' }));
      repo.create(createTestExecution({ id: 'te-2', projectId: 'proj-1' }));
      repo.create(createTestExecution({ id: 'te-3', projectId: 'proj-2' }));

      const proj1 = repo.findByProjectId('proj-1');
      expect(proj1).toHaveLength(2);
      expect(proj1.every((te) => te.projectId === 'proj-1')).toBe(true);
    });
  });

  describe('exists', () => {
    it('should return true when test execution exists', () => {
      repo.create(createTestExecution({ id: 'te-1' }));
      expect(repo.exists('te-1')).toBe(true);
    });

    it('should return false when not exists', () => {
      expect(repo.exists('non-existent')).toBe(false);
    });
  });

  describe('update', () => {
    it('should update an existing test execution', () => {
      const te = createTestExecution({ id: 'te-1', status: 'PENDING' });
      repo.create(te);

      const updated = repo.update('te-1', { ...te, status: 'RUNNING', updatedAt: new Date() });

      expect(updated.status).toBe('RUNNING');
      expect(repo.findById('te-1')?.status).toBe('RUNNING');
    });

    it('should throw NotFoundError for non-existent id', () => {
      const te = createTestExecution({ id: 'te-1' });

      expect(() => repo.update('non-existent', te)).toThrow('TestExecution with id \'non-existent\' not found');
    });

    it('should reject update with mismatched id', () => {
      const te = createTestExecution({ id: 'te-1' });
      repo.create(te);

      const differentTe = createTestExecution({ id: 'te-2' });

      expect(() => repo.update('te-1', differentTe)).toThrow("Entity ID mismatch: expected 'te-1', got 'te-2'");
    });

    it('should preserve other fields when updating', () => {
      const te = createTestExecution({ id: 'te-1', name: 'Original', status: 'PENDING' });
      repo.create(te);

      const updated = repo.update('te-1', { ...te, status: 'RUNNING', updatedAt: new Date() });

      expect(updated.name).toBe('Original');
      expect(updated.id).toBe('te-1');
    });

    it('should maintain isolation between instances', () => {
      const repo2 = new TestExecutionRepository();
      const te = createTestExecution({ id: 'te-1' });
      repo.create(te);

      repo.update('te-1', { ...te, status: 'RUNNING', updatedAt: new Date() });

      expect(repo.findById('te-1')?.status).toBe('RUNNING');
      expect(repo2.exists('te-1')).toBe(false);
    });
  });
});
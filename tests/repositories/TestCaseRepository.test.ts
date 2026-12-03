/**
 * QA Sprint - Tests
 * Unit tests for TestCaseRepository.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { TestCaseRepository } from '../../src/repositories';
import { createTestCase } from '../utils/test-helpers';

describe('TestCaseRepository', () => {
  let repo: TestCaseRepository;

  beforeEach(() => {
    repo = new TestCaseRepository();
  });

  describe('create', () => {
    it('should create and store a test case', () => {
      const tc = createTestCase({ id: 'tc-1' });
      const created = repo.create(tc);

      expect(created).toEqual(tc);
      expect(repo.findById('tc-1')).toEqual(tc);
    });

    it('should throw DuplicateIdError for duplicate id', () => {
      const tc = createTestCase({ id: 'tc-1' });
      repo.create(tc);

      expect(() => repo.create(tc)).toThrow('TestCase with id \'tc-1\' already exists');
    });
  });

  describe('findById', () => {
    it('should return test case when exists', () => {
      const tc = createTestCase({ id: 'tc-1' });
      repo.create(tc);

      expect(repo.findById('tc-1')).toEqual(tc);
    });

    it('should return undefined when not exists', () => {
      expect(repo.findById('non-existent')).toBeUndefined();
    });
  });

  describe('findAll', () => {
    it('should return all test cases', () => {
      repo.create(createTestCase({ id: 'tc-1' }));
      repo.create(createTestCase({ id: 'tc-2' }));

      expect(repo.findAll()).toHaveLength(2);
    });
  });

  describe('findByProjectId', () => {
    it('should return test cases for project', () => {
      repo.create(createTestCase({ id: 'tc-1', projectId: 'proj-1' }));
      repo.create(createTestCase({ id: 'tc-2', projectId: 'proj-1' }));
      repo.create(createTestCase({ id: 'tc-3', projectId: 'proj-2' }));

      const proj1 = repo.findByProjectId('proj-1');
      expect(proj1).toHaveLength(2);
      expect(proj1.every((tc) => tc.projectId === 'proj-1')).toBe(true);
    });
  });

  describe('exists', () => {
    it('should return true when test case exists', () => {
      repo.create(createTestCase({ id: 'tc-1' }));
      expect(repo.exists('tc-1')).toBe(true);
    });

    it('should return false when not exists', () => {
      expect(repo.exists('non-existent')).toBe(false);
    });
  });
});
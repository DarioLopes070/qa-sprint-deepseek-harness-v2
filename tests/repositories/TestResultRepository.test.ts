/**
 * QA Sprint - Tests
 * Unit tests for TestResultRepository.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { TestResultRepository } from '../../src/repositories';
import { createTestResult } from '../utils/test-helpers';

describe('TestResultRepository', () => {
  let repo: TestResultRepository;

  beforeEach(() => {
    repo = new TestResultRepository();
  });

  describe('create', () => {
    it('should create and store a test result', () => {
      const tr = createTestResult({ id: 'tr-1' });
      const created = repo.create(tr);

      expect(created).toEqual(tr);
      expect(repo.findById('tr-1')).toEqual(tr);
    });

    it('should throw DuplicateIdError for duplicate id', () => {
      const tr = createTestResult({ id: 'tr-1' });
      repo.create(tr);

      expect(() => repo.create(tr)).toThrow('TestResult with id \'tr-1\' already exists');
    });
  });

  describe('findById', () => {
    it('should return test result when exists', () => {
      const tr = createTestResult({ id: 'tr-1' });
      repo.create(tr);

      expect(repo.findById('tr-1')).toEqual(tr);
    });

    it('should return undefined when not exists', () => {
      expect(repo.findById('non-existent')).toBeUndefined();
    });
  });

  describe('findAll', () => {
    it('should return all test results', () => {
      repo.create(createTestResult({ id: 'tr-1' }));
      repo.create(createTestResult({ id: 'tr-2' }));

      expect(repo.findAll()).toHaveLength(2);
    });
  });

  describe('findByExecutionId', () => {
    it('should return test results for execution', () => {
      repo.create(createTestResult({ id: 'tr-1', executionId: 'te-1' }));
      repo.create(createTestResult({ id: 'tr-2', executionId: 'te-1' }));
      repo.create(createTestResult({ id: 'tr-3', executionId: 'te-2' }));

      const forTe1 = repo.findByExecutionId('te-1');
      expect(forTe1).toHaveLength(2);
      expect(forTe1.every((tr) => tr.executionId === 'te-1')).toBe(true);
    });
  });

  describe('findByTestCaseId', () => {
    it('should return test results for test case', () => {
      repo.create(createTestResult({ id: 'tr-1', testCaseId: 'tc-1' }));
      repo.create(createTestResult({ id: 'tr-2', testCaseId: 'tc-1' }));
      repo.create(createTestResult({ id: 'tr-3', testCaseId: 'tc-2' }));

      const forTc1 = repo.findByTestCaseId('tc-1');
      expect(forTc1).toHaveLength(2);
      expect(forTc1.every((tr) => tr.testCaseId === 'tc-1')).toBe(true);
    });
  });

  describe('exists', () => {
    it('should return true when test result exists', () => {
      repo.create(createTestResult({ id: 'tr-1' }));
      expect(repo.exists('tr-1')).toBe(true);
    });

    it('should return false when not exists', () => {
      expect(repo.exists('non-existent')).toBe(false);
    });
  });
});
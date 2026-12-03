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

  describe('update', () => {
    it('should update an existing test result', () => {
      const tr = createTestResult({ id: 'tr-1', result: 'PASS' });
      repo.create(tr);

      const updated = repo.update('tr-1', { ...tr, result: 'FAIL', errorMessage: 'Error', updatedAt: new Date() });

      expect(updated.result).toBe('FAIL');
      expect(updated.errorMessage).toBe('Error');
      expect(repo.findById('tr-1')?.result).toBe('FAIL');
    });

    it('should throw NotFoundError for non-existent id', () => {
      const tr = createTestResult({ id: 'tr-1' });

      expect(() => repo.update('non-existent', tr)).toThrow('TestResult with id \'non-existent\' not found');
    });

    it('should reject update with mismatched id', () => {
      const tr = createTestResult({ id: 'tr-1' });
      repo.create(tr);

      const differentTr = createTestResult({ id: 'tr-2' });

      expect(() => repo.update('tr-1', differentTr)).toThrow("Entity ID mismatch: expected 'tr-1', got 'tr-2'");
    });

    it('should preserve other fields when updating', () => {
      const tr = createTestResult({ id: 'tr-1', testCaseId: 'tc-1', executionId: 'te-1', result: 'PASS' });
      repo.create(tr);

      const updated = repo.update('tr-1', { ...tr, result: 'FAIL', updatedAt: new Date() });

      expect(updated.testCaseId).toBe('tc-1');
      expect(updated.executionId).toBe('te-1');
      expect(updated.id).toBe('tr-1');
    });

    it('should maintain isolation between instances', () => {
      const repo2 = new TestResultRepository();
      const tr = createTestResult({ id: 'tr-1' });
      repo.create(tr);

      repo.update('tr-1', { ...tr, result: 'FAIL', updatedAt: new Date() });

      expect(repo.findById('tr-1')?.result).toBe('FAIL');
      expect(repo2.exists('tr-1')).toBe(false);
    });
  });
});
/**
 * QA Sprint - Tests
 * Unit tests for DomainError and derived error classes.
 */

import { describe, it, expect } from 'vitest';
import {
  DomainError,
  NotFoundError,
  DuplicateIdError,
  InvalidReferenceError,
  ProjectInconsistencyError,
} from '../../src/errors';

describe('DomainError', () => {
  it('should create base error with code and message', () => {
    class TestError extends DomainError {
      constructor() {
        super('TEST_CODE', 'Test message', { detail: 'value' });
      }
    }

    const error = new TestError();
    expect(error.code).toBe('TEST_CODE');
    expect(error.message).toBe('Test message');
    expect(error.details).toEqual({ detail: 'value' });
    expect(error.name).toBe('TestError');
  });

  it('should serialize to JSON', () => {
    class TestError extends DomainError {
      constructor() {
        super('TEST_CODE', 'Test message', { detail: 'value' });
      }
    }

    const error = new TestError();
    const json = error.toJSON();
    expect(json.name).toBe('TestError');
    expect(json.code).toBe('TEST_CODE');
    expect(json.message).toBe('Test message');
    expect(json.details).toEqual({ detail: 'value' });
  });
});

describe('NotFoundError', () => {
  it('should create error with correct code and message', () => {
    const error = new NotFoundError('Project', 'proj-1');
    expect(error.code).toBe('NOT_FOUND');
    expect(error.message).toBe("Project with id 'proj-1' not found");
    expect(error.entityType).toBe('Project');
    expect(error.entityId).toBe('proj-1');
    expect(error.details).toEqual({ entityType: 'Project', entityId: 'proj-1' });
  });
});

describe('DuplicateIdError', () => {
  it('should create error with correct code and message', () => {
    const error = new DuplicateIdError('TestCase', 'tc-1');
    expect(error.code).toBe('DUPLICATE_ID');
    expect(error.message).toBe("TestCase with id 'tc-1' already exists");
    expect(error.entityType).toBe('TestCase');
    expect(error.entityId).toBe('tc-1');
  });
});

describe('InvalidReferenceError', () => {
  it('should create error with correct code, message and reason', () => {
    const error = new InvalidReferenceError('Project', 'proj-999', 'Project does not exist');
    expect(error.code).toBe('INVALID_REFERENCE');
    expect(error.message).toBe("Invalid Project reference: 'proj-999' - Project does not exist");
    expect(error.referenceType).toBe('Project');
    expect(error.referenceId).toBe('proj-999');
    expect(error.reason).toBe('Project does not exist');
  });
});

describe('ProjectInconsistencyError', () => {
  it('should create error with correct code and message', () => {
    const error = new ProjectInconsistencyError('TestCase', 'tc-1', 'proj-1', 'proj-2');
    expect(error.code).toBe('PROJECT_INCONSISTENCY');
    expect(error.message).toBe("TestCase 'tc-1' belongs to project 'proj-2', expected 'proj-1'");
    expect(error.entityType).toBe('TestCase');
    expect(error.entityId).toBe('tc-1');
    expect(error.expectedProjectId).toBe('proj-1');
    expect(error.actualProjectId).toBe('proj-2');
  });
});
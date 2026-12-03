/**
 * QA Sprint - Tests
 * Unit tests for InvalidStateTransitionError.
 */

import { describe, it, expect } from 'vitest';
import { InvalidStateTransitionError } from '../../src/errors';

describe('InvalidStateTransitionError', () => {
  it('should create error with correct code and message', () => {
    const error = new InvalidStateTransitionError('PENDING', 'COMPLETED');
    expect(error.code).toBe('INVALID_STATE_TRANSITION');
    expect(error.message).toBe("Invalid TestExecution status transition: 'PENDING' -> 'COMPLETED'");
    expect(error.currentStatus).toBe('PENDING');
    expect(error.targetStatus).toBe('COMPLETED');
    expect(error.details).toEqual({ currentStatus: 'PENDING', targetStatus: 'COMPLETED' });
  });

  it('should serialize to JSON', () => {
    const error = new InvalidStateTransitionError('RUNNING', 'PENDING');
    const json = error.toJSON();
    expect(json.name).toBe('InvalidStateTransitionError');
    expect(json.code).toBe('INVALID_STATE_TRANSITION');
    expect(json.message).toBe("Invalid TestExecution status transition: 'RUNNING' -> 'PENDING'");
    expect(json.details).toEqual({ currentStatus: 'RUNNING', targetStatus: 'PENDING' });
  });

  it('should inherit from DomainError', () => {
    const error = new InvalidStateTransitionError('PENDING', 'RUNNING');
    expect(error instanceof Error).toBe(true);
    expect(error.name).toBe('InvalidStateTransitionError');
  });
});
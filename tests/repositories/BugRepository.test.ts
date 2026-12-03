/**
 * QA Sprint - Tests
 * Unit tests for BugRepository.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { BugRepository } from '../../src/repositories';
import { createBug } from '../utils/test-helpers';

describe('BugRepository', () => {
  let repo: BugRepository;

  beforeEach(() => {
    repo = new BugRepository();
  });

  describe('create', () => {
    it('should create and store a bug', () => {
      const bug = createBug({ id: 'bug-1' });
      const created = repo.create(bug);

      expect(created).toEqual(bug);
      expect(repo.findById('bug-1')).toEqual(bug);
    });

    it('should throw DuplicateIdError for duplicate id', () => {
      const bug = createBug({ id: 'bug-1' });
      repo.create(bug);

      expect(() => repo.create(bug)).toThrow('Bug with id \'bug-1\' already exists');
    });
  });

  describe('findById', () => {
    it('should return bug when exists', () => {
      const bug = createBug({ id: 'bug-1' });
      repo.create(bug);

      expect(repo.findById('bug-1')).toEqual(bug);
    });

    it('should return undefined when not exists', () => {
      expect(repo.findById('non-existent')).toBeUndefined();
    });
  });

  describe('findAll', () => {
    it('should return all bugs', () => {
      repo.create(createBug({ id: 'bug-1' }));
      repo.create(createBug({ id: 'bug-2' }));

      expect(repo.findAll()).toHaveLength(2);
    });
  });

  describe('findByProjectId', () => {
    it('should return bugs for project', () => {
      repo.create(createBug({ id: 'bug-1', projectId: 'proj-1' }));
      repo.create(createBug({ id: 'bug-2', projectId: 'proj-1' }));
      repo.create(createBug({ id: 'bug-3', projectId: 'proj-2' }));

      const proj1 = repo.findByProjectId('proj-1');
      expect(proj1).toHaveLength(2);
      expect(proj1.every((b) => b.projectId === 'proj-1')).toBe(true);
    });
  });

  describe('exists', () => {
    it('should return true when bug exists', () => {
      repo.create(createBug({ id: 'bug-1' }));
      expect(repo.exists('bug-1')).toBe(true);
    });

    it('should return false when not exists', () => {
      expect(repo.exists('non-existent')).toBe(false);
    });
  });
});
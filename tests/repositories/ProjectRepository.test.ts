/**
 * QA Sprint - Tests
 * Unit tests for ProjectRepository.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { ProjectRepository } from '../../src/repositories';
import { createProject } from '../utils/test-helpers';

describe('ProjectRepository', () => {
  let repo: ProjectRepository;

  beforeEach(() => {
    repo = new ProjectRepository();
  });

  describe('create', () => {
    it('should create and store a project', () => {
      const project = createProject({ id: 'proj-1' });
      const created = repo.create(project);

      expect(created).toEqual(project);
      expect(repo.findById('proj-1')).toEqual(project);
    });

    it('should throw DuplicateIdError for duplicate id', () => {
      const project = createProject({ id: 'proj-1' });
      repo.create(project);

      expect(() => repo.create(project)).toThrow('Project with id \'proj-1\' already exists');
    });
  });

  describe('findById', () => {
    it('should return project when exists', () => {
      const project = createProject({ id: 'proj-1' });
      repo.create(project);

      const found = repo.findById('proj-1');
      expect(found).toEqual(project);
    });

    it('should return undefined when not exists', () => {
      const found = repo.findById('non-existent');
      expect(found).toBeUndefined();
    });
  });

  describe('findAll', () => {
    it('should return all projects', () => {
      repo.create(createProject({ id: 'proj-1' }));
      repo.create(createProject({ id: 'proj-2' }));

      const all = repo.findAll();
      expect(all).toHaveLength(2);
    });

    it('should return empty array when no projects', () => {
      const all = repo.findAll();
      expect(all).toEqual([]);
    });
  });

  describe('exists', () => {
    it('should return true when project exists', () => {
      repo.create(createProject({ id: 'proj-1' }));
      expect(repo.exists('proj-1')).toBe(true);
    });

    it('should return false when project does not exist', () => {
      expect(repo.exists('non-existent')).toBe(false);
    });
  });

  describe('isolation', () => {
    it('should maintain isolated state per instance', () => {
      const repo2 = new ProjectRepository();
      repo.create(createProject({ id: 'proj-1' }));

      expect(repo.exists('proj-1')).toBe(true);
      expect(repo2.exists('proj-1')).toBe(false);
    });
  });
});
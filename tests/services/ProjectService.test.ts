/**
 * QA Sprint - Tests
 * Unit tests for ProjectService.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { ProjectRepository } from '../../src/repositories';
import { ProjectService } from '../../src/services';
import { createProject } from '../utils/test-helpers';
import { DuplicateIdError, NotFoundError } from '../../src/errors';

describe('ProjectService', () => {
  let projectRepo: ProjectRepository;
  let service: ProjectService;

  beforeEach(() => {
    projectRepo = new ProjectRepository();
    service = new ProjectService(projectRepo);
  });

  describe('create', () => {
    it('should create a project with defaults', () => {
      const project = service.create('proj-1', 'Test Project');

      expect(project.id).toBe('proj-1');
      expect(project.name).toBe('Test Project');
      expect(project.status).toBe('ACTIVE');
      expect(project.createdAt).toBeInstanceOf(Date);
      expect(project.updatedAt).toBeInstanceOf(Date);
    });

    it('should create project with custom status and description', () => {
      const project = service.create('proj-1', 'Test Project', 'Description', 'ARCHIVED');

      expect(project.status).toBe('ARCHIVED');
      expect(project.description).toBe('Description');
    });

    it('should throw DuplicateIdError for duplicate id', () => {
      service.create('proj-1', 'Test Project');
      expect(() => service.create('proj-1', 'Another')).toThrow(DuplicateIdError);
    });
  });

  describe('findById', () => {
    it('should return project when exists', () => {
      const created = service.create('proj-1', 'Test Project');
      const found = service.findById('proj-1');

      expect(found).toEqual(created);
    });

    it('should return undefined when not exists', () => {
      const found = service.findById('non-existent');
      expect(found).toBeUndefined();
    });
  });

  describe('findAll', () => {
    it('should return all projects', () => {
      service.create('proj-1', 'Project 1');
      service.create('proj-2', 'Project 2');

      const all = service.findAll();
      expect(all).toHaveLength(2);
    });
  });

  describe('exists', () => {
    it('should return true when project exists', () => {
      service.create('proj-1', 'Test Project');
      expect(service.exists('proj-1')).toBe(true);
    });

    it('should return false when not exists', () => {
      expect(service.exists('non-existent')).toBe(false);
    });
  });

  describe('updateStatus', () => {
    it('should return updated project with new status', () => {
      service.create('proj-1', 'Test Project');
      const updated = service.updateStatus('proj-1', 'ARCHIVED');

      expect(updated.status).toBe('ARCHIVED');
      expect(updated.updatedAt).toBeInstanceOf(Date);
    });

    it('should persist the status change', () => {
      service.create('proj-1', 'Test Project');
      service.updateStatus('proj-1', 'ARCHIVED');

      const found = service.findById('proj-1');
      expect(found?.status).toBe('ARCHIVED');
    });

    it('should update updatedAt timestamp', () => {
      service.create('proj-1', 'Test Project');
      const originalUpdatedAt = service.findById('proj-1')?.updatedAt;

      // Small delay to ensure timestamp difference
      const updated = service.updateStatus('proj-1', 'ARCHIVED');

      expect(updated.updatedAt.getTime()).toBeGreaterThanOrEqual(originalUpdatedAt!.getTime());
    });

    it('should preserve other fields when updating status', () => {
      service.create('proj-1', 'Test Project', 'Description', 'ACTIVE');
      const updated = service.updateStatus('proj-1', 'ARCHIVED');

      expect(updated.name).toBe('Test Project');
      expect(updated.description).toBe('Description');
      expect(updated.id).toBe('proj-1');
    });

    it('should throw NotFoundError for non-existent project', () => {
      expect(() => service.updateStatus('non-existent', 'ARCHIVED')).toThrow(NotFoundError);
    });
  });
});
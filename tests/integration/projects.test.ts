/**
 * QA Sprint - Integration Tests for Project HTTP Endpoints
 * Tests the Project HTTP endpoints without starting a listener.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app';
import {
  ProjectRepository,
  TestCaseRepository,
  TestExecutionRepository,
  TestResultRepository,
  BugRepository,
} from '../../src/repositories';
import { NotFoundError, DuplicateIdError } from '../../src/errors';

function createTestDeps() {
  return {
    projectRepository: new ProjectRepository(),
    testCaseRepository: new TestCaseRepository(),
    testExecutionRepository: new TestExecutionRepository(),
    testResultRepository: new TestResultRepository(),
    bugRepository: new BugRepository(),
  };
}

describe('Project HTTP Endpoints', () => {
  let deps: ReturnType<typeof createTestDeps>;

  beforeEach(() => {
    // no shared state needed
  });

  function createTestApp() {
    return createApp({
      projectRepository: new ProjectRepository(),
      testCaseRepository: new TestCaseRepository(),
      testExecutionRepository: new TestExecutionRepository(),
      testResultRepository: new TestResultRepository(),
      bugRepository: new BugRepository(),
    });
  }

  describe('POST /api/v1/projects', () => {
    it('should create a project with valid data', async () => {
      const app = createApp(createTestDeps());

      const response = await request(app)
        .post('/api/v1/projects')
        .send({
          id: 'proj-1',
          name: 'Test Project',
          description: 'A test project',
          status: 'ACTIVE'
        });

      expect(response.status).toBe(201);
      expect(response.body).toMatchObject({
        id: 'proj-1',
        name: 'Test Project',
        description: 'A test project',
        status: 'ACTIVE'
      });
      expect(response.body.createdAt).toBeDefined();
      expect(response.body.updatedAt).toBeDefined();
    });

    it('should return 409 when creating project with duplicate id', async () => {
      const deps = {
        projectRepository: new (await import('../../src/repositories')).ProjectRepository(),
        testCaseRepository: new (await import('../../src/repositories')).TestCaseRepository(),
        testExecutionRepository: new (await import('../../src/repositories')).TestExecutionRepository(),
        testResultRepository: new (await import('../../src/repositories')).TestResultRepository(),
        bugRepository: new (await import('../../src/repositories')).BugRepository(),
      };
      
      const app = createApp(deps);
      
      // Create first project
      await request(app)
        .post('/api/v1/projects')
        .send({
          id: 'proj-1',
          name: 'Test Project',
        });

      // Try to create with same ID
      const response = await request(app)
        .post('/api/v1/projects')
        .send({
          id: 'proj-1',
          name: 'Another Project',
        });

      expect(response.status).toBe(409);
      expect(response.body.code).toBe('DUPLICATE_ID');
    });

    it('should return 400 for missing id', async () => {
      const response = await request(createApp({
        projectRepository: new (await import('../../src/repositories')).ProjectRepository(),
        testCaseRepository: new (await import('../../src/repositories')).TestCaseRepository(),
        testExecutionRepository: new (await import('../../src/repositories')).TestExecutionRepository(),
        testResultRepository: new (await import('../../src/repositories')).TestResultRepository(),
        bugRepository: new (await import('../../src/repositories')).BugRepository(),
      }))
        .post('/api/v1/projects')
        .send({
          name: 'Test Project',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should return 400 for empty name', async () => {
      const response = await request(createApp({
        projectRepository: new (await import('../../src/repositories')).ProjectRepository(),
        testCaseRepository: new (await import('../../src/repositories')).TestCaseRepository(),
        testExecutionRepository: new (await import('../../src/repositories')).TestExecutionRepository(),
        testResultRepository: new (await import('../../src/repositories')).TestResultRepository(),
        bugRepository: new (await import('../../src/repositories')).BugRepository(),
      }))
        .post('/api/v1/projects')
        .send({
          id: 'proj-1',
          name: '',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should return 400 for invalid status', async () => {
      const response = await request(createApp({
        projectRepository: new (await import('../../src/repositories')).ProjectRepository(),
        testCaseRepository: new (await import('../../src/repositories')).TestCaseRepository(),
        testExecutionRepository: new (await import('../../src/repositories')).TestExecutionRepository(),
        testResultRepository: new (await import('../../src/repositories')).TestResultRepository(),
        bugRepository: new (await import('../../src/repositories')).BugRepository(),
      }))
        .post('/api/v1/projects')
        .send({
          id: 'proj-1',
          name: 'Test Project',
          status: 'INVALID',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('GET /api/v1/projects', () => {
    it('should return empty array when no projects', async () => {
      const app = createApp({
        projectRepository: new (await import('../../src/repositories')).ProjectRepository(),
        testCaseRepository: new (await import('../../src/repositories')).TestCaseRepository(),
        testExecutionRepository: new (await import('../../src/repositories')).TestExecutionRepository(),
        testResultRepository: new (await import('../../src/repositories')).TestResultRepository(),
        bugRepository: new (await import('../../src/repositories')).BugRepository(),
      });

      const response = await request(app).get('/api/v1/projects');

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    it('should return all projects', async () => {
      const deps = {
        projectRepository: new (await import('../../src/repositories')).ProjectRepository(),
        testCaseRepository: new (await import('../../src/repositories')).TestCaseRepository(),
        testExecutionRepository: new (await import('../../src/repositories')).TestExecutionRepository(),
        testResultRepository: new (await import('../../src/repositories')).TestResultRepository(),
        bugRepository: new (await import('../../src/repositories')).BugRepository(),
      };
      
      const app = createApp(deps);
      
      // Create two projects
      await request(app).post('/api/v1/projects').send({
        id: 'proj-1',
        name: 'Project 1',
      });
      await request(app).post('/api/v1/projects').send({
        id: 'proj-2',
        name: 'Project 2',
      });

      const response = await request(app).get('/api/v1/projects');

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(2);
      expect(response.body.map((p: any) => p.id).sort()).toEqual(['proj-1', 'proj-2']);
    });
  });

  describe('GET /api/v1/projects/:id', () => {
    it('should return project when found', async () => {
      const deps = {
        projectRepository: new (await import('../../src/repositories')).ProjectRepository(),
        testCaseRepository: new (await import('../../src/repositories')).TestCaseRepository(),
        testExecutionRepository: new (await import('../../src/repositories')).TestExecutionRepository(),
        testResultRepository: new (await import('../../src/repositories')).TestResultRepository(),
        bugRepository: new (await import('../../src/repositories')).BugRepository(),
      };
      
      const app = createApp(deps);
      
      await request(app).post('/api/v1/projects').send({
        id: 'proj-1',
        name: 'Test Project',
      });

      const response = await request(app).get('/api/v1/projects/proj-1');

      expect(response.status).toBe(200);
      expect(response.body.id).toBe('proj-1');
      expect(response.body.name).toBe('Test Project');
    });

    it('should return 404 for non-existent project', async () => {
      const app = createApp({
        projectRepository: new (await import('../../src/repositories')).ProjectRepository(),
        testCaseRepository: new (await import('../../src/repositories')).TestCaseRepository(),
        testExecutionRepository: new (await import('../../src/repositories')).TestExecutionRepository(),
        testResultRepository: new (await import('../../src/repositories')).TestResultRepository(),
        bugRepository: new (await import('../../src/repositories')).BugRepository(),
      });

      const response = await request(app).get('/api/v1/projects/non-existent');

      expect(response.status).toBe(404);
      expect(response.body.code).toBe('NOT_FOUND');
      expect(response.body.message).toContain('not found');
    });

    it('should not expose stack trace', async () => {
      const app = createApp({
        projectRepository: new (await import('../../src/repositories')).ProjectRepository(),
        testCaseRepository: new (await import('../../src/repositories')).TestCaseRepository(),
        testExecutionRepository: new (await import('../../src/repositories')).TestExecutionRepository(),
        testResultRepository: new (await import('../../src/repositories')).TestResultRepository(),
        bugRepository: new (await import('../../src/repositories')).BugRepository(),
      });

      const response = await request(app).get('/api/v1/projects/non-existent');

      expect(response.body.stack).toBeUndefined();
      expect(response.text).not.toContain('stack');
      expect(response.text).not.toContain('at ');
    });
  });

  describe('Isolation Between App Instances', () => {
    it('should not share state between app instances', async () => {
      const deps1 = {
        projectRepository: new (await import('../../src/repositories')).ProjectRepository(),
        testCaseRepository: new (await import('../../src/repositories')).TestCaseRepository(),
        testExecutionRepository: new (await import('../../src/repositories')).TestExecutionRepository(),
        testResultRepository: new (await import('../../src/repositories')).TestResultRepository(),
        bugRepository: new (await import('../../src/repositories')).BugRepository(),
      };

      const deps2 = {
        projectRepository: new (await import('../../src/repositories')).ProjectRepository(),
        testCaseRepository: new (await import('../../src/repositories')).TestCaseRepository(),
        testExecutionRepository: new (await import('../../src/repositories')).TestExecutionRepository(),
        testResultRepository: new (await import('../../src/repositories')).TestResultRepository(),
        bugRepository: new (await import('../../src/repositories')).BugRepository(),
      };

      const app1 = createApp(deps1);
      const app2 = createApp(deps2);

      await request(app1).post('/api/v1/projects').send({
        id: 'proj-1',
        name: 'Project 1',
      });

      const response1 = await request(app1).get('/api/v1/projects');
      const response2 = await request(app2).get('/api/v1/projects');

      expect(response1.body).toHaveLength(1);
      expect(response2.body).toHaveLength(0);
    });
  });
});
/**
 * QA Sprint - Integration Tests for Bug HTTP Endpoints
 * Tests the Bug HTTP endpoints without starting a listener.
 */

import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app';
import {
  ProjectRepository,
  TestCaseRepository,
  TestExecutionRepository,
  TestResultRepository,
  BugRepository,
} from '../../src/repositories';
import { createProject, createTestCase, createTestExecution, createBug } from '../utils/test-helpers';
import { NotFoundError, DuplicateIdError, InvalidReferenceError, ProjectInconsistencyError } from '../../src/errors';

function createTestDeps() {
  return {
    projectRepository: new ProjectRepository(),
    testCaseRepository: new TestCaseRepository(),
    testExecutionRepository: new TestExecutionRepository(),
    testResultRepository: new TestResultRepository(),
    bugRepository: new BugRepository(),
  };
}

function createTestApp() {
  return createApp({
    projectRepository: new ProjectRepository(),
    testCaseRepository: new TestCaseRepository(),
    testExecutionRepository: new TestExecutionRepository(),
    testResultRepository: new TestResultRepository(),
    bugRepository: new BugRepository(),
  });
}

function createTestAppWithData() {
  const projectRepository = new ProjectRepository();
  const testCaseRepository = new TestCaseRepository();
  const testExecutionRepository = new TestExecutionRepository();
  const testResultRepository = new TestResultRepository();
  const bugRepository = new BugRepository();

  // Create a project
  projectRepository.create(createProject({ id: 'proj-1' }));

  return createApp({
    projectRepository,
    testCaseRepository,
    testExecutionRepository,
    testResultRepository,
    bugRepository,
  });
}

function createTestAppWithFullData() {
  const projectRepository = new ProjectRepository();
  const testCaseRepository = new TestCaseRepository();
  const testExecutionRepository = new TestExecutionRepository();
  const testResultRepository = new TestResultRepository();
  const bugRepository = new BugRepository();

  // Create a project
  projectRepository.create(createProject({ id: 'proj-1' }));

  // Create a test case
  testCaseRepository.create(createTestCase({ id: 'tc-1', projectId: 'proj-1' }));

  // Create a test execution
  testExecutionRepository.create(createTestExecution({ id: 'te-1', projectId: 'proj-1', testCaseIds: ['tc-1'] }));

  return createApp({
    projectRepository,
    testCaseRepository,
    testExecutionRepository,
    testResultRepository,
    bugRepository,
  });
}

function createAppWithCrossProjectData() {
  const projRepo = new ProjectRepository();
  projRepo.create(createProject({ id: 'proj-1' }));
  projRepo.create(createProject({ id: 'proj-2' }));

  const tcRepo = new TestCaseRepository();
  tcRepo.create(createTestCase({ id: 'tc-1', projectId: 'proj-1' }));
  tcRepo.create(createTestCase({ id: 'tc-other', projectId: 'proj-2' }));

  const teRepo = new TestExecutionRepository();
  teRepo.create(createTestExecution({ id: 'te-1', projectId: 'proj-1', testCaseIds: ['tc-1'] }));
  teRepo.create(createTestExecution({ id: 'te-other', projectId: 'proj-2', testCaseIds: ['tc-other'] }));

  return createApp({
    projectRepository: projRepo,
    testCaseRepository: tcRepo,
    testExecutionRepository: teRepo,
    testResultRepository: new TestResultRepository(),
    bugRepository: new BugRepository(),
  });
}

describe('Bug HTTP Endpoints', () => {
  describe('POST /api/v1/projects/:projectId/bugs', () => {
    it('should create a bug with defaults', async () => {
      const app = createTestAppWithData();

      const response = await request(app)
        .post('/api/v1/projects/proj-1/bugs')
        .send({
          id: 'bug-1',
          title: 'Test Bug',
          description: 'A test bug',
        });

      expect(response.status).toBe(201);
      expect(response.body.id).toBe('bug-1');
      expect(response.body.title).toBe('Test Bug');
      expect(response.body.description).toBe('A test bug');
      expect(response.body.projectId).toBe('proj-1');
      expect(response.body.severity).toBe('MEDIUM');
      expect(response.body.status).toBe('OPEN');
      expect(response.body.linkedTestCaseId).toBeUndefined();
      expect(response.body.linkedTestExecutionId).toBeUndefined();
      expect(response.body.createdAt).toBeDefined();
      expect(response.body.updatedAt).toBeDefined();
    });

    it('should create a bug with custom severity and status', async () => {
      const app = createTestAppWithData();

      const response = await request(app)
        .post('/api/v1/projects/proj-1/bugs')
        .send({
          id: 'bug-1',
          title: 'Test Bug',
          description: 'A test bug',
          severity: 'HIGH',
          status: 'IN_PROGRESS',
        });

      expect(response.status).toBe(201);
      expect(response.body.severity).toBe('HIGH');
      expect(response.body.status).toBe('IN_PROGRESS');
    });

    it('should create a bug with linkedTestCaseId', async () => {
      const app = createTestAppWithFullData();

      const response = await request(app)
        .post('/api/v1/projects/proj-1/bugs')
        .send({
          id: 'bug-1',
          title: 'Test Bug',
          description: 'A test bug',
          linkedTestCaseId: 'tc-1',
        });

      expect(response.status).toBe(201);
      expect(response.body.linkedTestCaseId).toBe('tc-1');
    });

    it('should create a bug with linkedTestExecutionId', async () => {
      const app = createTestAppWithFullData();

      const response = await request(app)
        .post('/api/v1/projects/proj-1/bugs')
        .send({
          id: 'bug-1',
          title: 'Test Bug',
          description: 'A test bug',
          linkedTestExecutionId: 'te-1',
        });

      expect(response.status).toBe(201);
      expect(response.body.linkedTestExecutionId).toBe('te-1');
    });

    it('should return 404 for non-existent project', async () => {
      const app = createTestApp();

      const response = await request(app)
        .post('/api/v1/projects/non-existent/bugs')
        .send({
          id: 'bug-1',
          title: 'Test Bug',
          description: 'A test bug',
        });

      expect(response.status).toBe(404);
      expect(response.body.code).toBe('NOT_FOUND');
    });

    it('should return 400 for non-existent linked TestCase', async () => {
      const app = createTestAppWithData();

      const response = await request(app)
        .post('/api/v1/projects/proj-1/bugs')
        .send({
          id: 'bug-1',
          title: 'Test Bug',
          description: 'A test bug',
          linkedTestCaseId: 'tc-999',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('INVALID_REFERENCE');
    });

    it('should return 409 for linked TestCase from different project', async () => {
      const app = createAppWithCrossProjectData();

      const response = await request(app)
        .post('/api/v1/projects/proj-1/bugs')
        .send({
          id: 'bug-1',
          title: 'Test Bug',
          description: 'A test bug',
          linkedTestCaseId: 'tc-other',
        });

      expect(response.status).toBe(409);
      expect(response.body.code).toBe('PROJECT_INCONSISTENCY');
    });

    it('should return 400 for non-existent linked TestExecution', async () => {
      const app = createTestAppWithData();

      const response = await request(app)
        .post('/api/v1/projects/proj-1/bugs')
        .send({
          id: 'bug-1',
          title: 'Test Bug',
          description: 'A test bug',
          linkedTestExecutionId: 'te-999',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('INVALID_REFERENCE');
    });

    it('should return 409 for linked TestExecution from different project', async () => {
      const app = createAppWithCrossProjectData();

      const response = await request(app)
        .post('/api/v1/projects/proj-1/bugs')
        .send({
          id: 'bug-1',
          title: 'Test Bug',
          description: 'A test bug',
          linkedTestExecutionId: 'te-other',
        });

      expect(response.status).toBe(409);
      expect(response.body.code).toBe('PROJECT_INCONSISTENCY');
    });

    it('should return 409 for duplicate bug ID', async () => {
      const app = createTestAppWithData();

      await request(app)
        .post('/api/v1/projects/proj-1/bugs')
        .send({
          id: 'bug-1',
          title: 'Test Bug',
          description: 'A test bug',
        });

      const response = await request(app)
        .post('/api/v1/projects/proj-1/bugs')
        .send({
          id: 'bug-1',
          title: 'Another Bug',
          description: 'Another test bug',
        });

      expect(response.status).toBe(409);
      expect(response.body.code).toBe('DUPLICATE_ID');
    });

    it('should return 400 when title is missing', async () => {
      const app = createTestAppWithData();

      const response = await request(app)
        .post('/api/v1/projects/proj-1/bugs')
        .send({
          id: 'bug-1',
          description: 'A test bug',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should return 400 when description is missing', async () => {
      const app = createTestAppWithData();

      const response = await request(app)
        .post('/api/v1/projects/proj-1/bugs')
        .send({
          id: 'bug-1',
          title: 'Test Bug',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should return 400 when severity is invalid', async () => {
      const app = createTestAppWithData();

      const response = await request(app)
        .post('/api/v1/projects/proj-1/bugs')
        .send({
          id: 'bug-1',
          title: 'Test Bug',
          description: 'A test bug',
          severity: 'INVALID',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should return 400 when status is invalid', async () => {
      const app = createTestAppWithData();

      const response = await request(app)
        .post('/api/v1/projects/proj-1/bugs')
        .send({
          id: 'bug-1',
          title: 'Test Bug',
          description: 'A test bug',
          status: 'INVALID',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should return 400 when projectId in body conflicts with path', async () => {
      const app = createTestAppWithData();

      const response = await request(app)
        .post('/api/v1/projects/proj-1/bugs')
        .send({
          id: 'bug-1',
          title: 'Test Bug',
          description: 'A test bug',
          projectId: 'proj-2',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('GET /api/v1/projects/:projectId/bugs', () => {
    it('should return empty array for project with no bugs', async () => {
      const app = createTestAppWithData();

      const response = await request(app)
        .get('/api/v1/projects/proj-1/bugs');

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    it('should return all bugs for a project', async () => {
      const app = createTestAppWithData();

      await request(app)
        .post('/api/v1/projects/proj-1/bugs')
        .send({
          id: 'bug-1',
          title: 'Bug 1',
          description: 'First bug',
        });

      await request(app)
        .post('/api/v1/projects/proj-1/bugs')
        .send({
          id: 'bug-2',
          title: 'Bug 2',
          description: 'Second bug',
        });

      const response = await request(app)
        .get('/api/v1/projects/proj-1/bugs');

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(2);
      expect(response.body.map((b: any) => b.id).sort()).toEqual(['bug-1', 'bug-2']);
    });

    it('should return 404 for non-existent project', async () => {
      const app = createTestApp();

      const response = await request(app)
        .get('/api/v1/projects/non-existent/bugs');

      expect(response.status).toBe(404);
      expect(response.body.code).toBe('NOT_FOUND');
    });

    it('should isolate bugs between projects', async () => {
      const projRepo = new ProjectRepository();
      projRepo.create(createProject({ id: 'proj-1' }));
      projRepo.create(createProject({ id: 'proj-2' }));

      const app = createApp({
        projectRepository: projRepo,
        testCaseRepository: new TestCaseRepository(),
        testExecutionRepository: new TestExecutionRepository(),
        testResultRepository: new TestResultRepository(),
        bugRepository: new BugRepository(),
      });

      await request(app)
        .post('/api/v1/projects/proj-1/bugs')
        .send({
          id: 'bug-1',
          title: 'Bug in Project 1',
          description: 'Bug in project 1',
        });

      await request(app)
        .post('/api/v1/projects/proj-2/bugs')
        .send({
          id: 'bug-2',
          title: 'Bug in Project 2',
          description: 'Bug in project 2',
        });

      const response1 = await request(app)
        .get('/api/v1/projects/proj-1/bugs');

      const response2 = await request(app)
        .get('/api/v1/projects/proj-2/bugs');

      expect(response1.body).toHaveLength(1);
      expect(response1.body[0].id).toBe('bug-1');
      expect(response2.body).toHaveLength(1);
      expect(response2.body[0].id).toBe('bug-2');
    });
  });

  describe('GET /api/v1/bugs/:id', () => {
    it('should return bug when found', async () => {
      const app = createTestAppWithData();

      await request(app)
        .post('/api/v1/projects/proj-1/bugs')
        .send({
          id: 'bug-1',
          title: 'Test Bug',
          description: 'A test bug',
        });

      const response = await request(app)
        .get('/api/v1/bugs/bug-1');

      expect(response.status).toBe(200);
      expect(response.body.id).toBe('bug-1');
      expect(response.body.title).toBe('Test Bug');
      expect(response.body.description).toBe('A test bug');
      expect(response.body.projectId).toBe('proj-1');
      expect(response.body.severity).toBe('MEDIUM');
      expect(response.body.status).toBe('OPEN');
    });

    it('should return 404 for non-existent bug', async () => {
      const app = createTestAppWithData();

      const response = await request(app)
        .get('/api/v1/bugs/non-existent');

      expect(response.status).toBe(404);
      expect(response.body.code).toBe('NOT_FOUND');
    });

    it('should ensure isolation between app instances', async () => {
      const app1 = createTestAppWithData();
      const app2 = createTestAppWithData();

      await request(app1)
        .post('/api/v1/projects/proj-1/bugs')
        .send({
          id: 'bug-1',
          title: 'Test Bug',
          description: 'A test bug',
        });

      const response = await request(app2)
        .get('/api/v1/bugs/bug-1');

      expect(response.status).toBe(404);
    });
  });
});
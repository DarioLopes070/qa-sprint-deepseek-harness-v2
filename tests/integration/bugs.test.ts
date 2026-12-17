/**
 * QA Sprint - Integration Tests for Bug HTTP Endpoints
 * Tests the Bug HTTP endpoints without starting a listener.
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
import { createProject, createTestCase, createTestExecution, createBug } from '../utils/test-helpers';
import { NotFoundError, DuplicateIdError, InvalidReferenceError, ProjectInconsistencyError, InvalidStateTransitionError } from '../../src/errors';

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

function createTestAppWithBug() {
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

  // Create a bug
  bugRepository.create(createBug({ id: 'bug-1', projectId: 'proj-1' }));

  return createApp({
    projectRepository,
    testCaseRepository,
    testExecutionRepository,
    testResultRepository,
    bugRepository,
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

  describe('PATCH /api/v1/projects/:projectId/bugs/:id', () => {
    let app: ReturnType<typeof createTestAppWithBug>;

    beforeEach(() => {
      app = createTestAppWithBug();
    });

    it('should update title', async () => {
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1')
        .send({
          title: 'Updated Bug Title',
        });

      expect(response.status).toBe(200);
      expect(response.body.title).toBe('Updated Bug Title');
      expect(response.body.description).toBe('A test bug');
      expect(response.body.severity).toBe('MEDIUM');
      expect(response.body.updatedAt).not.toBe('2024-01-01T00:00:00.000Z');
    });

    it('should update description', async () => {
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1')
        .send({
          description: 'Updated description',
        });

      expect(response.status).toBe(200);
      expect(response.body.description).toBe('Updated description');
      expect(response.body.title).toBe('Test Bug');
    });

    it('should update severity', async () => {
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1')
        .send({
          severity: 'HIGH',
        });

      expect(response.status).toBe(200);
      expect(response.body.severity).toBe('HIGH');
    });

    it('should update linkedTestCaseId to a valid string', async () => {
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1')
        .send({
          linkedTestCaseId: 'tc-1',
        });

      expect(response.status).toBe(200);
      expect(response.body.linkedTestCaseId).toBe('tc-1');
    });

    it('should update linkedTestCaseId to null to remove link', async () => {
      // First set a linkedTestCaseId
      await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1')
        .send({
          linkedTestCaseId: 'tc-1',
        });

      // Then remove it
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1')
        .send({
          linkedTestCaseId: null,
        });

      expect(response.status).toBe(200);
      expect(response.body.linkedTestCaseId === null || response.body.linkedTestCaseId === undefined).toBe(true);
    });

    it('should update linkedTestExecutionId to a valid string', async () => {
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1')
        .send({
          linkedTestExecutionId: 'te-1',
        });

      expect(response.status).toBe(200);
      expect(response.body.linkedTestExecutionId).toBe('te-1');
    });

    it('should update linkedTestExecutionId to null to remove link', async () => {
      // First set a linkedTestExecutionId
      await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1')
        .send({
          linkedTestExecutionId: 'te-1',
        });

      // Then remove it
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1')
        .send({
          linkedTestExecutionId: null,
        });

      expect(response.status).toBe(200);
      expect(response.body.linkedTestExecutionId === null || response.body.linkedTestExecutionId === undefined).toBe(true);
    });

    it('should update multiple fields at once', async () => {
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1')
        .send({
          title: 'Multi Update',
          severity: 'LOW',
          linkedTestCaseId: 'tc-1',
        });

      expect(response.status).toBe(200);
      expect(response.body.title).toBe('Multi Update');
      expect(response.body.severity).toBe('LOW');
      expect(response.body.linkedTestCaseId).toBe('tc-1');
      expect(response.body.description).toBe('A test bug'); // unchanged
    });

    it('should preserve fields not sent in the request', async () => {
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1')
        .send({
          title: 'New Title',
        });

      expect(response.status).toBe(200);
      expect(response.body.title).toBe('New Title');
      expect(response.body.description).toBe('A test bug');
      expect(response.body.severity).toBe('MEDIUM');
      expect(response.body.status).toBe('OPEN');
    });

    it('should return 400 for empty body', async () => {
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should return 400 for body with only immutable fields', async () => {
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1')
        .send({
          id: 'bug-2',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should return 400 for unknown field', async () => {
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1')
        .send({
          unknownField: 'value',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should return 400 for id in body', async () => {
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1')
        .send({
          id: 'bug-2',
          title: 'New Title',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should return 400 for projectId in body', async () => {
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1')
        .send({
          projectId: 'proj-2',
          title: 'New Title',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should return 400 for createdAt in body', async () => {
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1')
        .send({
          createdAt: '2024-01-01T00:00:00.000Z',
          title: 'New Title',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should return 400 for updatedAt in body', async () => {
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1')
        .send({
          updatedAt: '2024-01-01T00:00:00.000Z',
          title: 'New Title',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should return 400 for status in body', async () => {
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1')
        .send({
          status: 'CLOSED',
          title: 'New Title',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should return 400 for empty title', async () => {
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1')
        .send({
          title: '   ',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should return 400 for empty description', async () => {
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1')
        .send({
          description: '   ',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should return 400 for invalid severity', async () => {
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1')
        .send({
          severity: 'INVALID',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should return 400 for empty linkedTestCaseId string', async () => {
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1')
        .send({
          linkedTestCaseId: '   ',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should return 400 for empty linkedTestExecutionId string', async () => {
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1')
        .send({
          linkedTestExecutionId: '   ',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should return 404 for non-existent bug', async () => {
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/non-existent')
        .send({
          title: 'New Title',
        });

      expect(response.status).toBe(404);
      expect(response.body.code).toBe('NOT_FOUND');
    });

    it('should return 404 for non-existent project', async () => {
      const app2 = createTestApp();

      const response = await request(app2)
        .patch('/api/v1/projects/non-existent/bugs/bug-1')
        .send({
          title: 'New Title',
        });

      expect(response.status).toBe(404);
      expect(response.body.code).toBe('NOT_FOUND');
    });

    it('should return 404 for bug from different project', async () => {
      const projRepo = new ProjectRepository();
      projRepo.create(createProject({ id: 'proj-1' }));
      projRepo.create(createProject({ id: 'proj-2' }));

      const bugRepo = new BugRepository();
      bugRepo.create(createBug({ id: 'bug-1', projectId: 'proj-1' }));

      const app2 = createApp({
        projectRepository: projRepo,
        testCaseRepository: new TestCaseRepository(),
        testExecutionRepository: new TestExecutionRepository(),
        testResultRepository: new TestResultRepository(),
        bugRepository: bugRepo,
      });

      const response = await request(app2)
        .patch('/api/v1/projects/proj-2/bugs/bug-1')
        .send({
          title: 'New Title',
        });

      expect(response.status).toBe(404);
      expect(response.body.code).toBe('NOT_FOUND');
    });

    it('should return 400 for non-existent linkedTestCaseId', async () => {
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1')
        .send({
          linkedTestCaseId: 'tc-999',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('INVALID_REFERENCE');
    });

    it('should return 409 for linkedTestCaseId from different project', async () => {
      const projRepo = new ProjectRepository();
      projRepo.create(createProject({ id: 'proj-1' }));
      projRepo.create(createProject({ id: 'proj-2' }));

      const tcRepo = new TestCaseRepository();
      tcRepo.create(createTestCase({ id: 'tc-other', projectId: 'proj-2' }));

      const bugRepo = new BugRepository();
      bugRepo.create(createBug({ id: 'bug-1', projectId: 'proj-1' }));

      const app2 = createApp({
        projectRepository: projRepo,
        testCaseRepository: tcRepo,
        testExecutionRepository: new TestExecutionRepository(),
        testResultRepository: new TestResultRepository(),
        bugRepository: bugRepo,
      });

      const response = await request(app2)
        .patch('/api/v1/projects/proj-1/bugs/bug-1')
        .send({
          linkedTestCaseId: 'tc-other',
        });

      expect(response.status).toBe(409);
      expect(response.body.code).toBe('PROJECT_INCONSISTENCY');
    });

    it('should return 400 for non-existent linkedTestExecutionId', async () => {
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1')
        .send({
          linkedTestExecutionId: 'te-999',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('INVALID_REFERENCE');
    });

    it('should return 409 for linkedTestExecutionId from different project', async () => {
      const projRepo = new ProjectRepository();
      projRepo.create(createProject({ id: 'proj-1' }));
      projRepo.create(createProject({ id: 'proj-2' }));

      const teRepo = new TestExecutionRepository();
      teRepo.create(createTestExecution({ id: 'te-other', projectId: 'proj-2', testCaseIds: [] }));

      const bugRepo = new BugRepository();
      bugRepo.create(createBug({ id: 'bug-1', projectId: 'proj-1' }));

      const app2 = createApp({
        projectRepository: projRepo,
        testCaseRepository: new TestCaseRepository(),
        testExecutionRepository: teRepo,
        testResultRepository: new TestResultRepository(),
        bugRepository: bugRepo,
      });

      const response = await request(app2)
        .patch('/api/v1/projects/proj-1/bugs/bug-1')
        .send({
          linkedTestExecutionId: 'te-other',
        });

      expect(response.status).toBe(409);
      expect(response.body.code).toBe('PROJECT_INCONSISTENCY');
    });

    it('should update updatedAt on successful update', async () => {
      const beforeUpdate = await request(app)
        .get('/api/v1/bugs/bug-1');

      const beforeUpdatedAt = beforeUpdate.body.updatedAt;

      // Wait a bit to ensure timestamp changes
      await new Promise(resolve => setTimeout(resolve, 10));

      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1')
        .send({
          title: 'Updated Title',
        });

      expect(response.status).toBe(200);
      expect(new Date(response.body.updatedAt).getTime()).toBeGreaterThan(new Date(beforeUpdatedAt).getTime());
    });

    it('should not mutate bug on validation error', async () => {
      const beforeError = await request(app)
        .get('/api/v1/bugs/bug-1');

      await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1')
        .send({
          title: '   ', // invalid - empty after trim
        });

      const afterError = await request(app)
        .get('/api/v1/bugs/bug-1');

      expect(afterError.body.title).toBe(beforeError.body.title);
      expect(afterError.body.updatedAt).toBe(beforeError.body.updatedAt);
    });
  });

  describe('PATCH /api/v1/projects/:projectId/bugs/:id/status', () => {
    let app: ReturnType<typeof createTestAppWithBug>;

    beforeEach(() => {
      app = createTestAppWithBug();
    });

    it('should update status from OPEN to IN_PROGRESS', async () => {
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({
          status: 'IN_PROGRESS',
        });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('IN_PROGRESS');
      expect(response.body.updatedAt).not.toBe('2024-01-01T00:00:00.000Z');
    });

    it('should update status from IN_PROGRESS to OPEN', async () => {
      // First set to IN_PROGRESS
      await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({ status: 'IN_PROGRESS' });

      // Then back to OPEN
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({ status: 'OPEN' });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('OPEN');
    });

    it('should update status from IN_PROGRESS to RESOLVED', async () => {
      await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({ status: 'IN_PROGRESS' });

      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({ status: 'RESOLVED' });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('RESOLVED');
    });

    it('should update status from RESOLVED to IN_PROGRESS', async () => {
      await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({ status: 'IN_PROGRESS' });

      await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({ status: 'RESOLVED' });

      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({ status: 'IN_PROGRESS' });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('IN_PROGRESS');
    });

    it('should update status from RESOLVED to CLOSED', async () => {
      await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({ status: 'IN_PROGRESS' });

      await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({ status: 'RESOLVED' });

      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({ status: 'CLOSED' });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('CLOSED');
    });

    it('should return 400 for empty body', async () => {
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should return 400 for additional fields', async () => {
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({
          status: 'IN_PROGRESS',
          title: 'New Title',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should return 400 for invalid status', async () => {
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({
          status: 'INVALID',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should return 400 for OPEN -> RESOLVED (not allowed)', async () => {
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({
          status: 'RESOLVED',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('INVALID_STATE_TRANSITION');
    });

    it('should return 400 for OPEN -> CLOSED (not allowed)', async () => {
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({
          status: 'CLOSED',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('INVALID_STATE_TRANSITION');
    });

    it('should return 400 for CLOSED -> OPEN (CLOSED is terminal)', async () => {
      // First set to CLOSED via valid path
      await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({ status: 'IN_PROGRESS' });
      await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({ status: 'RESOLVED' });
      await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({ status: 'CLOSED' });

      // Now try to reopen
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({ status: 'OPEN' });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('INVALID_STATE_TRANSITION');
    });

    it('should return 400 for CLOSED -> IN_PROGRESS (CLOSED is terminal)', async () => {
      // First set to CLOSED via valid path
      await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({ status: 'IN_PROGRESS' });
      await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({ status: 'RESOLVED' });
      await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({ status: 'CLOSED' });

      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({ status: 'IN_PROGRESS' });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('INVALID_STATE_TRANSITION');
    });

    it('should return 400 for CLOSED -> RESOLVED (CLOSED is terminal)', async () => {
      // First set to CLOSED via valid path
      await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({ status: 'IN_PROGRESS' });
      await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({ status: 'RESOLVED' });
      await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({ status: 'CLOSED' });

      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({ status: 'RESOLVED' });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('INVALID_STATE_TRANSITION');
    });

    it('should return 400 for CLOSED -> CLOSED (same state not allowed)', async () => {
      // First set to CLOSED via valid path
      await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({ status: 'IN_PROGRESS' });
      await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({ status: 'RESOLVED' });
      await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({ status: 'CLOSED' });

      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({ status: 'CLOSED' });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('INVALID_STATE_TRANSITION');
    });

    it('should return 400 for OPEN -> OPEN (same state not allowed)', async () => {
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({ status: 'OPEN' });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('INVALID_STATE_TRANSITION');
    });

    it('should return 400 for IN_PROGRESS -> IN_PROGRESS (same state not allowed)', async () => {
      // First set to IN_PROGRESS
      await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({ status: 'IN_PROGRESS' });

      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({ status: 'IN_PROGRESS' });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('INVALID_STATE_TRANSITION');
    });

    it('should return 400 for RESOLVED -> RESOLVED (same state not allowed)', async () => {
      // First set to RESOLVED via valid path
      await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({ status: 'IN_PROGRESS' });
      await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({ status: 'RESOLVED' });

      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({ status: 'RESOLVED' });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('INVALID_STATE_TRANSITION');
    });

    it('should return 404 for non-existent bug', async () => {
      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/non-existent/status')
        .send({
          status: 'IN_PROGRESS',
        });

      expect(response.status).toBe(404);
      expect(response.body.code).toBe('NOT_FOUND');
    });

    it('should return 404 for non-existent project', async () => {
      const app2 = createTestApp();

      const response = await request(app2)
        .patch('/api/v1/projects/non-existent/bugs/bug-1/status')
        .send({
          status: 'IN_PROGRESS',
        });

      expect(response.status).toBe(404);
      expect(response.body.code).toBe('NOT_FOUND');
    });

    it('should return 404 for bug from different project', async () => {
      const projRepo = new ProjectRepository();
      projRepo.create(createProject({ id: 'proj-1' }));
      projRepo.create(createProject({ id: 'proj-2' }));

      const bugRepo = new BugRepository();
      bugRepo.create(createBug({ id: 'bug-1', projectId: 'proj-1' }));

      const app2 = createApp({
        projectRepository: projRepo,
        testCaseRepository: new TestCaseRepository(),
        testExecutionRepository: new TestExecutionRepository(),
        testResultRepository: new TestResultRepository(),
        bugRepository: bugRepo,
      });

      const response = await request(app2)
        .patch('/api/v1/projects/proj-2/bugs/bug-1/status')
        .send({
          status: 'IN_PROGRESS',
        });

      expect(response.status).toBe(404);
      expect(response.body.code).toBe('NOT_FOUND');
    });

    it('should update updatedAt on successful status change', async () => {
      const beforeUpdate = await request(app)
        .get('/api/v1/bugs/bug-1');

      const beforeUpdatedAt = beforeUpdate.body.updatedAt;

      await new Promise(resolve => setTimeout(resolve, 10));

      const response = await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({
          status: 'IN_PROGRESS',
        });

      expect(response.status).toBe(200);
      expect(new Date(response.body.updatedAt).getTime()).toBeGreaterThan(new Date(beforeUpdatedAt).getTime());
    });

    it('should not mutate bug on validation error', async () => {
      const beforeError = await request(app)
        .get('/api/v1/bugs/bug-1');

      await request(app)
        .patch('/api/v1/projects/proj-1/bugs/bug-1/status')
        .send({
          status: 'INVALID',
        });

      const afterError = await request(app)
        .get('/api/v1/bugs/bug-1');

      expect(afterError.body.status).toBe(beforeError.body.status);
      expect(afterError.body.updatedAt).toBe(beforeError.body.updatedAt);
    });
  });

  describe('Regression tests for existing endpoints', () => {
    it('POST /api/v1/projects/:projectId/bugs should still work', async () => {
      const app = createTestAppWithData();

      const response = await request(app)
        .post('/api/v1/projects/proj-1/bugs')
        .send({
          id: 'new-bug',
          title: 'New Bug',
          description: 'A new bug',
        });

      expect(response.status).toBe(201);
      expect(response.body.id).toBe('new-bug');
      expect(response.body.status).toBe('OPEN');
    });

    it('GET /api/v1/projects/:projectId/bugs should still work', async () => {
      const app = createTestAppWithData();

      await request(app)
        .post('/api/v1/projects/proj-1/bugs')
        .send({
          id: 'bug-1',
          title: 'Bug 1',
          description: 'First bug',
        });

      const response = await request(app)
        .get('/api/v1/projects/proj-1/bugs');

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect(response.body[0].id).toBe('bug-1');
    });

    it('GET /api/v1/bugs/:id should still work', async () => {
      const app = createTestAppWithBug();

      const response = await request(app)
        .get('/api/v1/bugs/bug-1');

      expect(response.status).toBe(200);
      expect(response.body.id).toBe('bug-1');
      expect(response.body.title).toBe('Test Bug');
    });
  });
});

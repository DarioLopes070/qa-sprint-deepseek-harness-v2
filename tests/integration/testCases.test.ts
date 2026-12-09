/**
 * QA Sprint - Integration Tests for TestCase HTTP Endpoints
 * Tests the TestCase HTTP endpoints without starting a listener.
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
import { NotFoundError, DuplicateIdError, InvalidReferenceError } from '../../src/errors';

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
  projectRepository.create({
    id: 'proj-1',
    name: 'Test Project',
    status: 'ACTIVE',
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  return createApp({
    projectRepository,
    testCaseRepository: new TestCaseRepository(),
    testExecutionRepository: new TestExecutionRepository(),
    testResultRepository: new TestResultRepository(),
    bugRepository: new BugRepository(),
  });
}

describe('TestCase HTTP Endpoints', () => {
  describe('POST /api/v1/projects/:projectId/test-cases', () => {
    it('should create a test case with valid data', async () => {
      const app = createTestAppWithData();

      const response = await request(app)
        .post('/api/v1/projects/proj-1/test-cases')
        .send({
          id: 'tc-1',
          title: 'Test Case 1',
          projectId: 'proj-1',
          steps: [{ stepNumber: 1, action: 'step 1', expected: 'expected 1' }],
          expectedResult: 'success',
        });

      expect(response.status).toBe(201);
      expect(response.body.id).toBe('tc-1');
      expect(response.body.title).toBe('Test Case 1');
      expect(response.body.projectId).toBe('proj-1');
      expect(response.body.steps).toHaveLength(1);
      expect(response.body.expectedResult).toBe('success');
      expect(response.body.priority).toBe('MEDIUM');
      expect(response.body.status).toBe('ACTIVE');
      expect(response.body.version).toBe(1);
      expect(response.body.createdAt).toBeDefined();
      expect(response.body.updatedAt).toBeDefined();
    });

    it('should create a test case with custom values', async () => {
      const app = createTestAppWithData();

      const response = await request(app)
        .post('/api/v1/projects/proj-1/test-cases')
        .send({
          id: 'tc-1',
          title: 'Test Case 1',
          description: 'Test description',
          projectId: 'proj-1',
          steps: [
            { stepNumber: 1, action: 'step 1', expected: 'expected 1' },
            { stepNumber: 2, action: 'step 2', expected: 'expected 2' },
          ],
          expectedResult: 'success',
          priority: 'HIGH',
          status: 'DEPRECATED',
          version: 2,
        });

      expect(response.status).toBe(201);
      expect(response.body.priority).toBe('HIGH');
      expect(response.body.description).toBe('Test description');
      expect(response.body.status).toBe('DEPRECATED');
      expect(response.body.version).toBe(2);
    });

    it('should reject creation with missing body', async () => {
      const app = createTestAppWithData();

      const response = await request(app)
        .post('/api/v1/projects/proj-1/test-cases')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should reject creation with missing id', async () => {
      const app = createTestAppWithData();

      const response = await request(app)
        .post('/api/v1/projects/proj-1/test-cases')
        .send({
          title: 'Test Case',
          projectId: 'proj-1',
          steps: [{ stepNumber: 1, action: 'step 1', expected: 'expected 1' }],
          expectedResult: 'success',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should reject creation with missing title', async () => {
      const app = createTestAppWithData();

      const response = await request(app)
        .post('/api/v1/projects/proj-1/test-cases')
        .send({
          id: 'tc-1',
          projectId: 'proj-1',
          steps: [{ stepNumber: 1, action: 'step 1', expected: 'expected 1' }],
          expectedResult: 'success',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should reject creation with missing steps', async () => {
      const app = createTestAppWithData();

      const response = await request(app)
        .post('/api/v1/projects/proj-1/test-cases')
        .send({
          id: 'tc-1',
          title: 'Test Case',
          projectId: 'proj-1',
          expectedResult: 'success',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should reject creation with empty steps array', async () => {
      const app = createTestAppWithData();

      const response = await request(app)
        .post('/api/v1/projects/proj-1/test-cases')
        .send({
          id: 'tc-1',
          title: 'Test Case',
          projectId: 'proj-1',
          steps: [],
          expectedResult: 'success',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should reject creation with invalid step structure', async () => {
      const app = createTestAppWithData();

      const response = await request(app)
        .post('/api/v1/projects/proj-1/test-cases')
        .send({
          id: 'tc-1',
          title: 'Test Case',
          projectId: 'proj-1',
          steps: [{ stepNumber: 1, action: 'step 1' }], // missing expected
          expectedResult: 'success',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should reject creation with missing expectedResult', async () => {
      const app = createTestAppWithData();

      const response = await request(app)
        .post('/api/v1/projects/proj-1/test-cases')
        .send({
          id: 'tc-1',
          title: 'Test Case',
          projectId: 'proj-1',
          steps: [{ stepNumber: 1, action: 'step 1', expected: 'expected 1' }],
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should reject creation with invalid priority', async () => {
      const app = createTestAppWithData();

      const response = await request(app)
        .post('/api/v1/projects/proj-1/test-cases')
        .send({
          id: 'tc-1',
          title: 'Test Case',
          projectId: 'proj-1',
          steps: [{ stepNumber: 1, action: 'step 1', expected: 'expected 1' }],
          expectedResult: 'success',
          priority: 'INVALID',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should reject creation with invalid status', async () => {
      const app = createTestAppWithData();

      const response = await request(app)
        .post('/api/v1/projects/proj-1/test-cases')
        .send({
          id: 'tc-1',
          title: 'Test Case',
          projectId: 'proj-1',
          steps: [{ stepNumber: 1, action: 'step 1', expected: 'expected 1' }],
          expectedResult: 'success',
          status: 'INVALID',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should reject creation with invalid version', async () => {
      const app = createTestAppWithData();

      const response = await request(app)
        .post('/api/v1/projects/proj-1/test-cases')
        .send({
          id: 'tc-1',
          title: 'Test Case',
          projectId: 'proj-1',
          steps: [{ stepNumber: 1, action: 'step 1', expected: 'expected 1' }],
          expectedResult: 'success',
          version: 0,
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should reject creation with mismatched projectId in body', async () => {
      const app = createTestAppWithData();

      const response = await request(app)
        .post('/api/v1/projects/proj-1/test-cases')
        .send({
          id: 'tc-1',
          title: 'Test Case',
          projectId: 'proj-2', // mismatch with path
          steps: [{ stepNumber: 1, action: 'step 1', expected: 'expected 1' }],
          expectedResult: 'success',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should reject creation for non-existent project', async () => {
      const app = createTestAppWithData();

      const response = await request(app)
        .post('/api/v1/projects/non-existent/test-cases')
        .send({
          id: 'tc-1',
          title: 'Test Case',
          projectId: 'non-existent',
          steps: [{ stepNumber: 1, action: 'step 1', expected: 'expected 1' }],
          expectedResult: 'success',
        });

      expect(response.status).toBe(404);
      expect(response.body.code).toBe('NOT_FOUND');
    });

    it('should reject creation with duplicate ID', async () => {
      const app = createTestAppWithData();

      await request(app)
        .post('/api/v1/projects/proj-1/test-cases')
        .send({
          id: 'tc-1',
          title: 'Test Case 1',
          projectId: 'proj-1',
          steps: [{ stepNumber: 1, action: 'step 1', expected: 'expected 1' }],
          expectedResult: 'success',
        });

      const response = await request(app)
        .post('/api/v1/projects/proj-1/test-cases')
        .send({
          id: 'tc-1', // duplicate ID
          title: 'Another Test Case',
          projectId: 'proj-1',
          steps: [{ stepNumber: 1, action: 'step 1', expected: 'expected 1' }],
          expectedResult: 'success',
        });

      expect(response.status).toBe(409);
      expect(response.body.code).toBe('DUPLICATE_ID');
    });

    it('should reject creation with invalid step structure', async () => {
      const app = createTestAppWithData();

      const response = await request(app)
        .post('/api/v1/projects/proj-1/test-cases')
        .send({
          id: 'tc-1',
          title: 'Test Case',
          projectId: 'proj-1',
          steps: [{ stepNumber: 1, action: 'step 1' }], // missing expected
          expectedResult: 'success',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('GET /api/v1/projects/:projectId/test-cases', () => {
    it('should return empty array for project with no test cases', async () => {
      const app = createTestAppWithData();

      const response = await request(app).get('/api/v1/projects/proj-1/test-cases');

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    it('should return all test cases for a project', async () => {
      const app = createTestAppWithData();

      await request(app)
        .post('/api/v1/projects/proj-1/test-cases')
        .send({
          id: 'tc-1',
          title: 'Test Case 1',
          projectId: 'proj-1',
          steps: [{ stepNumber: 1, action: 'step 1', expected: 'expected 1' }],
          expectedResult: 'success',
        });

      await request(app)
        .post('/api/v1/projects/proj-1/test-cases')
        .send({
          id: 'tc-2',
          title: 'Test Case 2',
          projectId: 'proj-1',
          steps: [{ stepNumber: 1, action: 'step 2', expected: 'expected 2' }],
          expectedResult: 'success',
        });

      const response = await request(app).get('/api/v1/projects/proj-1/test-cases');

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(2);
      expect(response.body.map((tc: any) => tc.id).sort()).toEqual(['tc-1', 'tc-2']);
    });

    it('should return 404 for non-existent project', async () => {
      const app = createTestAppWithData();

      const response = await request(app).get('/api/v1/projects/non-existent/test-cases');

      expect(response.status).toBe(404);
      expect(response.body.code).toBe('NOT_FOUND');
    });

    it('should not expose stack trace', async () => {
      const app = createTestAppWithData();

      const response = await request(app).get('/api/v1/projects/non-existent/test-cases');

      expect(response.body.stack).toBeUndefined();
      expect(response.text).not.toContain('stack');
      expect(response.text).not.toContain('at ');
    });

    it('should isolate test cases between app instances', async () => {
      const deps1 = {
        projectRepository: new ProjectRepository(),
        testCaseRepository: new TestCaseRepository(),
        testExecutionRepository: new TestExecutionRepository(),
        testResultRepository: new TestResultRepository(),
        bugRepository: new BugRepository(),
      };

      const deps2 = {
        projectRepository: new ProjectRepository(),
        testCaseRepository: new TestCaseRepository(),
        testExecutionRepository: new TestExecutionRepository(),
        testResultRepository: new TestResultRepository(),
        bugRepository: new BugRepository(),
      };

      // Set up test data in app1
      deps1.projectRepository.create({
        id: 'proj-1',
        name: 'Test Project',
        status: 'ACTIVE',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      deps1.testCaseRepository.create({
        id: 'tc-1',
        title: 'Test Case 1',
        projectId: 'proj-1',
        steps: [{ stepNumber: 1, action: 'step 1', expected: 'expected 1' }],
        expectedResult: 'success',
        priority: 'MEDIUM',
        status: 'ACTIVE',
        version: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const app1 = createApp(deps1);
      const app2 = createApp({
        projectRepository: new ProjectRepository(),
        testCaseRepository: new TestCaseRepository(),
        testExecutionRepository: new TestExecutionRepository(),
        testResultRepository: new TestResultRepository(),
        bugRepository: new BugRepository(),
      });

      await request(app1)
        .post('/api/v1/projects/proj-1/test-cases')
        .send({
          id: 'tc-1',
          title: 'Test Case 1',
          projectId: 'proj-1',
          steps: [{ stepNumber: 1, action: 'step 1', expected: 'expected 1' }],
          expectedResult: 'success',
        });

      const response1 = await request(app1).get('/api/v1/projects/proj-1/test-cases');
      const response2 = await request(app2).get('/api/v1/projects/proj-1/test-cases');

      expect(response1.status).toBe(200);
      expect(response1.body).toHaveLength(1);

      // app2 has no project created, so should return 404
      expect(response2.status).toBe(404);
      expect(response2.body.code).toBe('NOT_FOUND');
    });
  });

  describe('GET /api/v1/test-cases/:id', () => {
    it('should return test case when found', async () => {
      const app = createTestAppWithData();

      await request(app)
        .post('/api/v1/projects/proj-1/test-cases')
        .send({
          id: 'tc-1',
          title: 'Test Case 1',
          projectId: 'proj-1',
          steps: [{ stepNumber: 1, action: 'step 1', expected: 'expected 1' }],
          expectedResult: 'success',
        });

      const response = await request(app).get('/api/v1/test-cases/tc-1');

      expect(response.status).toBe(200);
      expect(response.body.id).toBe('tc-1');
      expect(response.body.title).toBe('Test Case 1');
      expect(response.body.projectId).toBe('proj-1');
      expect(response.body.steps).toHaveLength(1);
    });

    it('should return 404 for non-existent test case', async () => {
      const app = createTestApp();

      const response = await request(app).get('/api/v1/test-cases/non-existent');

      expect(response.status).toBe(404);
      expect(response.body.code).toBe('NOT_FOUND');
      expect(response.body.message).toContain('not found');
    });

    it('should not expose stack trace', async () => {
      const app = createTestApp();

      const response = await request(app).get('/api/v1/test-cases/non-existent');

      expect(response.body.stack).toBeUndefined();
      expect(response.text).not.toContain('stack');
      expect(response.text).not.toContain('at ');
    });

    it('should isolate test cases between app instances', async () => {
      const deps1 = {
        projectRepository: new ProjectRepository(),
        testCaseRepository: new TestCaseRepository(),
        testExecutionRepository: new TestExecutionRepository(),
        testResultRepository: new TestResultRepository(),
        bugRepository: new BugRepository(),
      };

      const deps2 = {
        projectRepository: new ProjectRepository(),
        testCaseRepository: new TestCaseRepository(),
        testExecutionRepository: new TestExecutionRepository(),
        testResultRepository: new TestResultRepository(),
        bugRepository: new BugRepository(),
      };

      // Set up test data in app1
      deps1.projectRepository.create({
        id: 'proj-1',
        name: 'Test Project',
        status: 'ACTIVE',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      deps1.testCaseRepository.create({
        id: 'tc-1',
        title: 'Test Case 1',
        projectId: 'proj-1',
        steps: [{ stepNumber: 1, action: 'step 1', expected: 'expected 1' }],
        expectedResult: 'success',
        priority: 'MEDIUM',
        status: 'ACTIVE',
        version: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const app1 = createApp(deps1);
      const app2 = createApp({
        projectRepository: new ProjectRepository(),
        testCaseRepository: new TestCaseRepository(),
        testExecutionRepository: new TestExecutionRepository(),
        testResultRepository: new TestResultRepository(),
        bugRepository: new BugRepository(),
      });

      await request(app1)
        .post('/api/v1/projects/proj-1/test-cases')
        .send({
          id: 'tc-1',
          title: 'Test Case 1',
          projectId: 'proj-1',
          steps: [{ stepNumber: 1, action: 'step 1', expected: 'expected 1' }],
          expectedResult: 'success',
        });

      const response1 = await request(app1).get('/api/v1/test-cases/tc-1');
      const response2 = await request(app2).get('/api/v1/test-cases/tc-1');

      expect(response1.status).toBe(200);
      expect(response1.body.id).toBe('tc-1');

      // app2 has no test case created, so should return 404
      expect(response2.status).toBe(404);
      expect(response2.body.code).toBe('NOT_FOUND');
    });
  });
});
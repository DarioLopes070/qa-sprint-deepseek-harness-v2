/**
 * QA Sprint - Integration Tests for TestResult HTTP Endpoints
 * Tests the TestResult HTTP endpoints without starting a listener.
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
import { InvalidStateTransitionError, InvalidReferenceError } from '../../src/errors';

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

  // Create test cases
  testCaseRepository.create({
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

  testCaseRepository.create({
    id: 'tc-2',
    title: 'Test Case 2',
    projectId: 'proj-1',
    steps: [{ stepNumber: 1, action: 'step 1', expected: 'expected 1' }],
    expectedResult: 'success',
    priority: 'MEDIUM',
    status: 'ACTIVE',
    version: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  return createApp({
    projectRepository,
    testCaseRepository,
    testExecutionRepository,
    testResultRepository,
    bugRepository,
  });
}

describe('TestResult HTTP Endpoints', () => {
  describe('POST /api/v1/test-executions/:executionId/results', () => {
    it('should create a PASS result for a PENDING execution', async () => {
      const app = createTestAppWithData();

      // Create a test execution
      await request(app)
        .post('/api/v1/test-executions')
        .send({
          id: 'te-1',
          projectId: 'proj-1',
          name: 'Test Execution 1',
          testCaseIds: ['tc-1'],
        });

      const response = await request(app)
        .post('/api/v1/test-executions/te-1/results')
        .send({
          id: 'tr-1',
          testCaseId: 'tc-1',
          testCaseVersion: 1,
          result: 'PASS',
        });

      expect(response.status).toBe(201);
      expect(response.body.id).toBe('tr-1');
      expect(response.body.testCaseId).toBe('tc-1');
      expect(response.body.executionId).toBe('te-1');
      expect(response.body.testCaseVersion).toBe(1);
      expect(response.body.result).toBe('PASS');
      expect(response.body.executedAt).toBeDefined();
      expect(response.body.errorMessage).toBeUndefined();
      expect(response.body.executionTimeMs).toBeUndefined();
    });

    it('should create a FAIL result with errorMessage', async () => {
      const app = createTestAppWithData();

      await request(app)
        .post('/api/v1/test-executions')
        .send({
          id: 'te-1',
          projectId: 'proj-1',
          name: 'Test Execution 1',
          testCaseIds: ['tc-1'],
        });

      const response = await request(app)
        .post('/api/v1/test-executions/te-1/results')
        .send({
          id: 'tr-1',
          testCaseId: 'tc-1',
          testCaseVersion: 1,
          result: 'FAIL',
          errorMessage: 'Assertion failed',
        });

      expect(response.status).toBe(201);
      expect(response.body.result).toBe('FAIL');
      expect(response.body.errorMessage).toBe('Assertion failed');
    });

    it('should create a SKIP result', async () => {
      const app = createTestAppWithData();

      await request(app)
        .post('/api/v1/test-executions')
        .send({
          id: 'te-1',
          projectId: 'proj-1',
          name: 'Test Execution 1',
          testCaseIds: ['tc-1'],
        });

      const response = await request(app)
        .post('/api/v1/test-executions/te-1/results')
        .send({
          id: 'tr-1',
          testCaseId: 'tc-1',
          testCaseVersion: 1,
          result: 'SKIP',
        });

      expect(response.status).toBe(201);
      expect(response.body.result).toBe('SKIP');
    });

    it('should create a result in a RUNNING execution', async () => {
      const app = createTestAppWithData();

      await request(app)
        .post('/api/v1/test-executions')
        .send({
          id: 'te-1',
          projectId: 'proj-1',
          name: 'Test Execution 1',
          testCaseIds: ['tc-1'],
        });

      await request(app).post('/api/v1/test-executions/te-1/start');

      const response = await request(app)
        .post('/api/v1/test-executions/te-1/results')
        .send({
          id: 'tr-1',
          testCaseId: 'tc-1',
          testCaseVersion: 1,
          result: 'PASS',
        });

      expect(response.status).toBe(201);
      expect(response.body.result).toBe('PASS');
    });

    it('should reject creation in a COMPLETED execution', async () => {
      const app = createTestAppWithData();

      await request(app)
        .post('/api/v1/test-executions')
        .send({
          id: 'te-1',
          projectId: 'proj-1',
          name: 'Test Execution 1',
          testCaseIds: ['tc-1'],
        });

      await request(app).post('/api/v1/test-executions/te-1/start');
      await request(app).post('/api/v1/test-executions/te-1/complete');

      const response = await request(app)
        .post('/api/v1/test-executions/te-1/results')
        .send({
          id: 'tr-1',
          testCaseId: 'tc-1',
          testCaseVersion: 1,
          result: 'PASS',
        });

      expect(response.status).toBe(409);
      expect(response.body.code).toBe('INVALID_STATE_TRANSITION');
    });

    it('should reject creation with missing body', async () => {
      const app = createTestAppWithData();

      await request(app)
        .post('/api/v1/test-executions')
        .send({
          id: 'te-1',
          projectId: 'proj-1',
          name: 'Test Execution 1',
          testCaseIds: ['tc-1'],
        });

      const response = await request(app)
        .post('/api/v1/test-executions/te-1/results')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should reject creation with missing id', async () => {
      const app = createTestAppWithData();

      await request(app)
        .post('/api/v1/test-executions')
        .send({
          id: 'te-1',
          projectId: 'proj-1',
          name: 'Test Execution 1',
          testCaseIds: ['tc-1'],
        });

      const response = await request(app)
        .post('/api/v1/test-executions/te-1/results')
        .send({
          testCaseId: 'tc-1',
          testCaseVersion: 1,
          result: 'PASS',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should reject creation with missing testCaseId', async () => {
      const app = createTestAppWithData();

      await request(app)
        .post('/api/v1/test-executions')
        .send({
          id: 'te-1',
          projectId: 'proj-1',
          name: 'Test Execution 1',
          testCaseIds: ['tc-1'],
        });

      const response = await request(app)
        .post('/api/v1/test-executions/te-1/results')
        .send({
          id: 'tr-1',
          testCaseVersion: 1,
          result: 'PASS',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should reject creation with missing testCaseVersion', async () => {
      const app = createTestAppWithData();

      await request(app)
        .post('/api/v1/test-executions')
        .send({
          id: 'te-1',
          projectId: 'proj-1',
          name: 'Test Execution 1',
          testCaseIds: ['tc-1'],
        });

      const response = await request(app)
        .post('/api/v1/test-executions/te-1/results')
        .send({
          id: 'tr-1',
          testCaseId: 'tc-1',
          result: 'PASS',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should reject creation with missing result', async () => {
      const app = createTestAppWithData();

      await request(app)
        .post('/api/v1/test-executions')
        .send({
          id: 'te-1',
          projectId: 'proj-1',
          name: 'Test Execution 1',
          testCaseIds: ['tc-1'],
        });

      const response = await request(app)
        .post('/api/v1/test-executions/te-1/results')
        .send({
          id: 'tr-1',
          testCaseId: 'tc-1',
          testCaseVersion: 1,
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should reject creation with invalid result value', async () => {
      const app = createTestAppWithData();

      await request(app)
        .post('/api/v1/test-executions')
        .send({
          id: 'te-1',
          projectId: 'proj-1',
          name: 'Test Execution 1',
          testCaseIds: ['tc-1'],
        });

      const response = await request(app)
        .post('/api/v1/test-executions/te-1/results')
        .send({
          id: 'tr-1',
          testCaseId: 'tc-1',
          testCaseVersion: 1,
          result: 'INVALID',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should reject creation with negative executionTimeMs', async () => {
      const app = createTestAppWithData();

      await request(app)
        .post('/api/v1/test-executions')
        .send({
          id: 'te-1',
          projectId: 'proj-1',
          name: 'Test Execution 1',
          testCaseIds: ['tc-1'],
        });

      const response = await request(app)
        .post('/api/v1/test-executions/te-1/results')
        .send({
          id: 'tr-1',
          testCaseId: 'tc-1',
          testCaseVersion: 1,
          result: 'PASS',
          executionTimeMs: -1,
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('VALIDATION_ERROR');
    });

    it('should accept executionTimeMs = 0', async () => {
      const app = createTestAppWithData();

      await request(app)
        .post('/api/v1/test-executions')
        .send({
          id: 'te-1',
          projectId: 'proj-1',
          name: 'Test Execution 1',
          testCaseIds: ['tc-1'],
        });

      const response = await request(app)
        .post('/api/v1/test-executions/te-1/results')
        .send({
          id: 'tr-1',
          testCaseId: 'tc-1',
          testCaseVersion: 1,
          result: 'PASS',
          executionTimeMs: 0,
        });

      expect(response.status).toBe(201);
      expect(response.body.executionTimeMs).toBe(0);
    });

    it('should accept executionTimeMs as positive number', async () => {
      const app = createTestAppWithData();

      await request(app)
        .post('/api/v1/test-executions')
        .send({
          id: 'te-1',
          projectId: 'proj-1',
          name: 'Test Execution 1',
          testCaseIds: ['tc-1'],
        });

      const response = await request(app)
        .post('/api/v1/test-executions/te-1/results')
        .send({
          id: 'tr-1',
          testCaseId: 'tc-1',
          testCaseVersion: 1,
          result: 'PASS',
          executionTimeMs: 1500,
        });

      expect(response.status).toBe(201);
      expect(response.body.executionTimeMs).toBe(1500);
    });

    it('should reject creation for non-existent execution', async () => {
      const app = createTestAppWithData();

      const response = await request(app)
        .post('/api/v1/test-executions/non-existent/results')
        .send({
          id: 'tr-1',
          testCaseId: 'tc-1',
          testCaseVersion: 1,
          result: 'PASS',
        });

      expect(response.status).toBe(404);
      expect(response.body.code).toBe('NOT_FOUND');
    });

    it('should reject creation for non-existent TestCase', async () => {
      const app = createTestAppWithData();

      await request(app)
        .post('/api/v1/test-executions')
        .send({
          id: 'te-1',
          projectId: 'proj-1',
          name: 'Test Execution 1',
          testCaseIds: ['tc-1'],
        });

      const response = await request(app)
        .post('/api/v1/test-executions/te-1/results')
        .send({
          id: 'tr-1',
          testCaseId: 'non-existent-tc',
          testCaseVersion: 1,
          result: 'PASS',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('INVALID_REFERENCE');
    });

    it('should reject creation with invalid TestCase version', async () => {
      const app = createTestAppWithData();

      await request(app)
        .post('/api/v1/test-executions')
        .send({
          id: 'te-1',
          projectId: 'proj-1',
          name: 'Test Execution 1',
          testCaseIds: ['tc-1'],
        });

      const response = await request(app)
        .post('/api/v1/test-executions/te-1/results')
        .send({
          id: 'tr-1',
          testCaseId: 'tc-1',
          testCaseVersion: 999,
          result: 'PASS',
        });

      expect(response.status).toBe(400);
      expect(response.body.code).toBe('INVALID_REFERENCE');
    });

    it('should reject creation with TestCase from different project', async () => {
      const projectRepository = new ProjectRepository();
      const testCaseRepository = new TestCaseRepository();
      const testExecutionRepository = new TestExecutionRepository();
      const testResultRepository = new TestResultRepository();
      const bugRepository = new BugRepository();

      // Create proj-1 and tc-1
      projectRepository.create({
        id: 'proj-1',
        name: 'Test Project',
        status: 'ACTIVE',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      testCaseRepository.create({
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

      // Create proj-2 and tc-2
      projectRepository.create({
        id: 'proj-2',
        name: 'Test Project 2',
        status: 'ACTIVE',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      testCaseRepository.create({
        id: 'tc-2',
        title: 'Test Case 2',
        projectId: 'proj-2',
        steps: [{ stepNumber: 1, action: 'step 1', expected: 'expected 1' }],
        expectedResult: 'success',
        priority: 'MEDIUM',
        status: 'ACTIVE',
        version: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const app = createApp({
        projectRepository,
        testCaseRepository,
        testExecutionRepository: new TestExecutionRepository(),
        testResultRepository: new TestResultRepository(),
        bugRepository: new BugRepository(),
      });

      // Create execution in proj-1
      await request(app)
        .post('/api/v1/test-executions')
        .send({
          id: 'te-1',
          projectId: 'proj-1',
          name: 'Test Execution 1',
          testCaseIds: ['tc-1'],
        });

      // Try to create result for tc-2 (belongs to proj-2)
      const response = await request(app)
        .post('/api/v1/test-executions/te-1/results')
        .send({
          id: 'tr-1',
          testCaseId: 'tc-2',
          testCaseVersion: 1,
          result: 'PASS',
        });

      expect(response.status).toBe(409);
      expect(response.body.code).toBe('PROJECT_INCONSISTENCY');
    });

    it('should reject creation with duplicate ID', async () => {
      const app = createTestAppWithData();

      await request(app)
        .post('/api/v1/test-executions')
        .send({
          id: 'te-1',
          projectId: 'proj-1',
          name: 'Test Execution 1',
          testCaseIds: ['tc-1'],
        });

      await request(app)
        .post('/api/v1/test-executions/te-1/results')
        .send({
          id: 'tr-1',
          testCaseId: 'tc-1',
          testCaseVersion: 1,
          result: 'PASS',
        });

      const response = await request(app)
        .post('/api/v1/test-executions/te-1/results')
        .send({
          id: 'tr-1',
          testCaseId: 'tc-1',
          testCaseVersion: 1,
          result: 'FAIL',
        });

      expect(response.status).toBe(409);
      expect(response.body.code).toBe('DUPLICATE_ID');
    });

    it('should allow multiple results for the same TestCase', async () => {
      const app = createTestAppWithData();

      await request(app)
        .post('/api/v1/test-executions')
        .send({
          id: 'te-1',
          projectId: 'proj-1',
          name: 'Test Execution 1',
          testCaseIds: ['tc-1'],
        });

      await request(app)
        .post('/api/v1/test-executions/te-1/results')
        .send({
          id: 'tr-1',
          testCaseId: 'tc-1',
          testCaseVersion: 1,
          result: 'PASS',
        });

      const response = await request(app)
        .post('/api/v1/test-executions/te-1/results')
        .send({
          id: 'tr-2',
          testCaseId: 'tc-1',
          testCaseVersion: 1,
          result: 'FAIL',
        });

      expect(response.status).toBe(201);
      expect(response.body.id).toBe('tr-2');
      expect(response.body.testCaseId).toBe('tc-1');
    });

    it('should not expose stack trace in errors', async () => {
      const app = createTestAppWithData();

      const response = await request(app)
        .post('/api/v1/test-executions/non-existent/results')
        .send({
          id: 'tr-1',
          testCaseId: 'tc-1',
          testCaseVersion: 1,
          result: 'PASS',
        });

      expect(response.body.stack).toBeUndefined();
      expect(response.text).not.toContain('stack');
      expect(response.text).not.toContain('at ');
    });
  });

  describe('GET /api/v1/test-executions/:executionId/results', () => {
    it('should return empty array for execution with no results', async () => {
      const app = createTestAppWithData();

      await request(app)
        .post('/api/v1/test-executions')
        .send({
          id: 'te-1',
          projectId: 'proj-1',
          name: 'Test Execution 1',
          testCaseIds: ['tc-1'],
        });

      const response = await request(app).get('/api/v1/test-executions/te-1/results');

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    it('should return results for execution with one result', async () => {
      const app = createTestAppWithData();

      await request(app)
        .post('/api/v1/test-executions')
        .send({
          id: 'te-1',
          projectId: 'proj-1',
          name: 'Test Execution 1',
          testCaseIds: ['tc-1'],
        });

      await request(app)
        .post('/api/v1/test-executions/te-1/results')
        .send({
          id: 'tr-1',
          testCaseId: 'tc-1',
          testCaseVersion: 1,
          result: 'PASS',
        });

      const response = await request(app).get('/api/v1/test-executions/te-1/results');

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(1);
      expect(response.body[0].id).toBe('tr-1');
      expect(response.body[0].result).toBe('PASS');
    });

    it('should return multiple results for execution', async () => {
      const app = createTestAppWithData();

      await request(app)
        .post('/api/v1/test-executions')
        .send({
          id: 'te-1',
          projectId: 'proj-1',
          name: 'Test Execution 1',
          testCaseIds: ['tc-1', 'tc-2'],
        });

      await request(app)
        .post('/api/v1/test-executions/te-1/results')
        .send({
          id: 'tr-1',
          testCaseId: 'tc-1',
          testCaseVersion: 1,
          result: 'PASS',
        });

      await request(app)
        .post('/api/v1/test-executions/te-1/results')
        .send({
          id: 'tr-2',
          testCaseId: 'tc-2',
          testCaseVersion: 1,
          result: 'FAIL',
        });

      const response = await request(app).get('/api/v1/test-executions/te-1/results');

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(2);
      expect(response.body.map(r => r.id).sort()).toEqual(['tr-1', 'tr-2']);
    });

    it('should return 404 for non-existent execution', async () => {
      const app = createTestApp();

      const response = await request(app).get('/api/v1/test-executions/non-existent/results');

      expect(response.status).toBe(404);
      expect(response.body.code).toBe('NOT_FOUND');
    });

    it('should not expose stack trace in errors', async () => {
      const app = createTestApp();

      const response = await request(app).get('/api/v1/test-executions/non-existent/results');

      expect(response.body.stack).toBeUndefined();
      expect(response.text).not.toContain('stack');
      expect(response.text).not.toContain('at ');
    });

    it('should isolate results between app instances', async () => {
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
      const app2 = createApp(deps2);

      await request(app1)
        .post('/api/v1/test-executions')
        .send({
          id: 'te-1',
          projectId: 'proj-1',
          name: 'Test Execution 1',
          testCaseIds: ['tc-1'],
        });

      await request(app1)
        .post('/api/v1/test-executions/te-1/results')
        .send({
          id: 'tr-1',
          testCaseId: 'tc-1',
          testCaseVersion: 1,
          result: 'PASS',
        });

      const response1 = await request(app1).get('/api/v1/test-executions/te-1/results');
      const response2 = await request(app2).get('/api/v1/test-executions/te-1/results');

      expect(response1.status).toBe(200);
      expect(response1.body).toHaveLength(1);

      // app2 should not see app1's execution - returns 404
      expect(response2.status).toBe(404);
      expect(response2.body.code).toBe('NOT_FOUND');
    });

    it('should preserve TestResult historical testCaseVersion after TestCase update', async () => {
      const app = createTestAppWithData();

      // Create a test execution
      await request(app)
        .post('/api/v1/test-executions')
        .send({
          id: 'te-1',
          projectId: 'proj-1',
          name: 'Test Execution 1',
          testCaseIds: ['tc-1'],
        });

      // Create a TestResult with testCaseVersion = 1 (initial version)
      await request(app)
        .post('/api/v1/test-executions/te-1/results')
        .send({
          id: 'tr-1',
          testCaseId: 'tc-1',
          testCaseVersion: 1,
          result: 'PASS',
        });

      // Verify initial TestResult
      const resultBefore = await request(app).get('/api/v1/test-executions/te-1/results');
      expect(resultBefore.body[0].testCaseVersion).toBe(1);

      // Update the TestCase (semantic change - increments version to 2)
      await request(app)
        .patch('/api/v1/test-cases/tc-1')
        .send({ title: 'Updated Title' });

      // Verify TestCase version was incremented
      const tcResponse = await request(app).get('/api/v1/test-cases/tc-1');
      expect(tcResponse.body.version).toBe(2);

      // Verify TestResult historical testCaseVersion is preserved (still 1)
      const resultAfter = await request(app).get('/api/v1/test-executions/te-1/results');
      expect(resultAfter.body[0].testCaseVersion).toBe(1);
      expect(resultAfter.body[0].result).toBe('PASS');
    });

    it('should preserve TestResult historical testCaseVersion after TestCase status change to DEPRECATED', async () => {
      const app = createTestAppWithData();

      // Create a test execution
      await request(app)
        .post('/api/v1/test-executions')
        .send({
          id: 'te-1',
          projectId: 'proj-1',
          name: 'Test Execution 1',
          testCaseIds: ['tc-1'],
        });

      // Create a TestResult with testCaseVersion = 1
      await request(app)
        .post('/api/v1/test-executions/te-1/results')
        .send({
          id: 'tr-1',
          testCaseId: 'tc-1',
          testCaseVersion: 1,
          result: 'PASS',
        });

      // Verify initial TestResult
      const resultBefore = await request(app).get('/api/v1/test-executions/te-1/results');
      expect(resultBefore.body[0].testCaseVersion).toBe(1);

      // Change TestCase status to DEPRECATED (does not increment version)
      await request(app)
        .patch('/api/v1/test-cases/tc-1/status')
        .send({ status: 'DEPRECATED' });

      // Verify TestCase version remains 1 (status-only change)
      const tcResponse = await request(app).get('/api/v1/test-cases/tc-1');
      expect(tcResponse.body.version).toBe(1);
      expect(tcResponse.body.status).toBe('DEPRECATED');

      // Verify TestResult historical testCaseVersion is preserved (still 1)
      const resultAfter = await request(app).get('/api/v1/test-executions/te-1/results');
      expect(resultAfter.body[0].testCaseVersion).toBe(1);
      expect(resultAfter.body[0].result).toBe('PASS');
    });
  });
});
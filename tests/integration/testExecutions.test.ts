/**
 * QA Sprint - Integration Tests for TestExecution HTTP Endpoints
 * Tests the TestExecution HTTP endpoints without starting a listener.
 */

import { describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'
import { createApp } from '../../src/app'
import {
  ProjectRepository,
  TestCaseRepository,
  TestExecutionRepository,
  TestResultRepository,
  BugRepository,
} from '../../src/repositories'
import { NotFoundError, DuplicateIdError, InvalidReferenceError, ProjectInconsistencyError, InvalidStateTransitionError } from '../../src/errors'
import { TestResultService } from '../../src/services'
import { TestCase } from '../../src/types'

function createTestDeps() {
  return {
    projectRepository: new ProjectRepository(),
    testCaseRepository: new TestCaseRepository(),
    testExecutionRepository: new TestExecutionRepository(),
    testResultRepository: new TestResultRepository(),
    bugRepository: new BugRepository(),
  }
}

describe('TestExecution HTTP Endpoints', () => {
  function createTestApp() {
    return createApp({
      projectRepository: new ProjectRepository(),
      testCaseRepository: new TestCaseRepository(),
      testExecutionRepository: new TestExecutionRepository(),
      testResultRepository: new TestResultRepository(),
      bugRepository: new BugRepository(),
    })
  }

  function createTestAppWithData() {
    const projectRepository = new ProjectRepository()
    const testCaseRepository = new TestCaseRepository()
    const testExecutionRepository = new TestExecutionRepository()
    const testResultRepository = new TestResultRepository()
    const bugRepository = new BugRepository()

    // Create a project
    projectRepository.create({
      id: 'proj-1',
      name: 'Test Project',
      status: 'ACTIVE',
      createdAt: new Date(),
      updatedAt: new Date()
    })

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
      updatedAt: new Date()
    })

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
      updatedAt: new Date()
    })

    return createApp({
      projectRepository,
      testCaseRepository,
      testExecutionRepository,
      testResultRepository,
      bugRepository,
    })
  }

  describe('TestExecution HTTP Endpoints', () => {
    function createTestApp() {
      return createApp({
        projectRepository: new ProjectRepository(),
        testCaseRepository: new TestCaseRepository(),
        testExecutionRepository: new TestExecutionRepository(),
        testResultRepository: new TestResultRepository(),
        bugRepository: new BugRepository(),
      })
    }

    function createTestAppWithData() {
      const projectRepository = new ProjectRepository()
      const testCaseRepository = new TestCaseRepository()
      const testExecutionRepository = new TestExecutionRepository()
      const testResultRepository = new TestResultRepository()
      const bugRepository = new BugRepository()

      // Create a project
      projectRepository.create({
        id: 'proj-1',
        name: 'Test Project',
        status: 'ACTIVE',
        createdAt: new Date(),
        updatedAt: new Date()
      })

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
        updatedAt: new Date()
      })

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
        updatedAt: new Date()
      })

      return createApp({
        projectRepository,
        testCaseRepository,
        testExecutionRepository,
        testResultRepository,
        bugRepository,
      })
    }

    describe('POST /api/v1/test-executions', () => {
      it('should create a test execution with valid data', async () => {
        const app = createTestAppWithData()

        const response = await request(app)
          .post('/api/v1/test-executions')
          .send({
            id: 'te-1',
            projectId: 'proj-1',
            name: 'Test Execution 1',
            testCaseIds: ['tc-1', 'tc-2'],
            description: 'Test execution 1',
            environment: 'test',
          })

        expect(response.status).toBe(201)
        expect(response.body.id).toBe('te-1')
        expect(response.body.projectId).toBe('proj-1')
        expect(response.body.name).toBe('Test Execution 1')
        expect(response.body.testCaseIds).toEqual(['tc-1', 'tc-2'])
        expect(response.body.description).toBe('Test execution 1')
        expect(response.body.status).toBe('PENDING')
        expect(response.body.testResults).toEqual([])
        expect(response.body.createdAt).toBeDefined()
        expect(response.body.updatedAt).toBeDefined()
      })

      it('should return 409 when creating test execution with duplicate id', async () => {
        const app = createTestAppWithData()

        // Create first test execution
        await request(app)
          .post('/api/v1/test-executions')
          .send({
            id: 'te-1',
            projectId: 'proj-1',
            name: 'Test Execution 1',
            testCaseIds: ['tc-1'],
          })

        // Try to create with same ID
        const response = await request(app)
          .post('/api/v1/test-executions')
          .send({
            id: 'te-1',
            projectId: 'proj-1',
            name: 'Another Execution',
            testCaseIds: ['tc-1'],
          })

        expect(response.status).toBe(409)
        expect(response.body.code).toBe('DUPLICATE_ID')
      })

      it('should return 400 for missing id', async () => {
        const response = await request(createTestApp())
          .post('/api/v1/test-executions')
          .send({
            projectId: 'proj-1',
            name: 'Test Execution',
            testCaseIds: ['tc-1'],
          })

        expect(response.status).toBe(400)
        expect(response.body.code).toBe('VALIDATION_ERROR')
      })

      it('should return 400 for missing projectId', async () => {
        const response = await request(createTestApp())
          .post('/api/v1/test-executions')
          .send({
            id: 'te-1',
            name: 'Test Execution',
            testCaseIds: ['tc-1'],
          })

        expect(response.status).toBe(400)
        expect(response.body.code).toBe('VALIDATION_ERROR')
      })

      it('should return 400 for missing name', async () => {
        const response = await request(createTestApp())
          .post('/api/v1/test-executions')
          .send({
            id: 'te-1',
            projectId: 'proj-1',
            testCaseIds: ['tc-1'],
          })

        expect(response.status).toBe(400)
        expect(response.body.code).toBe('VALIDATION_ERROR')
      })

      it('should return 400 for missing testCaseIds', async () => {
        const response = await request(createTestApp())
          .post('/api/v1/test-executions')
          .send({
            id: 'te-1',
            projectId: 'proj-1',
            name: 'Test Execution',
          })

        expect(response.status).toBe(400)
        expect(response.body.code).toBe('VALIDATION_ERROR')
      })

      it('should return 400 for invalid testCaseIds type', async () => {
        const response = await request(createTestApp())
          .post('/api/v1/test-executions')
          .send({
            id: 'te-1',
            projectId: 'proj-1',
            name: 'Test Execution',
            testCaseIds: 'not-an-array',
          })

        expect(response.status).toBe(400)
        expect(response.body.code).toBe('VALIDATION_ERROR')
      })

      it('should return 400 for invalid aggregatedResult', async () => {
        const response = await request(createTestApp())
          .post('/api/v1/test-executions')
          .send({
            id: 'te-1',
            projectId: 'proj-1',
            name: 'Test Execution',
            testCaseIds: ['tc-1'],
            aggregatedResult: 'INVALID',
          })

        expect(response.status).toBe(400)
        expect(response.body.code).toBe('VALIDATION_ERROR')
      })
    })

    describe('POST /api/v1/test-executions - additional validation', () => {
      it('should accept empty testCaseIds array', async () => {
        const app = createTestAppWithData()

        const response = await request(app)
          .post('/api/v1/test-executions')
          .send({
            id: 'te-1',
            projectId: 'proj-1',
            name: 'Test Execution 1',
            testCaseIds: [],
          })

        expect(response.status).toBe(201)
        expect(response.body.testCaseIds).toEqual([])
        expect(response.body.status).toBe('PENDING')
      })

      it('should return 400 for non-existent project', async () => {
        const app = createTestAppWithData()

        const response = await request(app)
          .post('/api/v1/test-executions')
          .send({
            id: 'te-1',
            projectId: 'non-existent-project',
            name: 'Test Execution 1',
            testCaseIds: ['tc-1'],
          })

        expect(response.status).toBe(400)
        expect(response.body.code).toBe('INVALID_REFERENCE')
      })

      it('should return 400 for non-existent TestCase', async () => {
        const app = createTestAppWithData()

        const response = await request(app)
          .post('/api/v1/test-executions')
          .send({
            id: 'te-1',
            projectId: 'proj-1',
            name: 'Test Execution 1',
            testCaseIds: ['non-existent-tc'],
          })

        expect(response.status).toBe(400)
        expect(response.body.code).toBe('INVALID_REFERENCE')
      })

      it('should return 409 for TestCase belonging to different project', async () => {
        // Create app with additional project and test case in a different project
        const projectRepository = new ProjectRepository()
        const testCaseRepository = new TestCaseRepository()
        const testExecutionRepository = new TestExecutionRepository()
        const testResultRepository = new TestResultRepository()
        const bugRepository = new BugRepository()

        // Create proj-1 and tc-1 (for proj-1)
        projectRepository.create({
          id: 'proj-1',
          name: 'Test Project',
          status: 'ACTIVE',
          createdAt: new Date(),
          updatedAt: new Date()
        })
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
          updatedAt: new Date()
        })

        // Create proj-2 and tc-3 (for proj-2)
        projectRepository.create({
          id: 'proj-2',
          name: 'Test Project 2',
          status: 'ACTIVE',
          createdAt: new Date(),
          updatedAt: new Date()
        })
        testCaseRepository.create({
          id: 'tc-3',
          title: 'Test Case 3',
          projectId: 'proj-2',
          steps: [{ stepNumber: 1, action: 'step 1', expected: 'expected 1' }],
          expectedResult: 'success',
          priority: 'MEDIUM',
          status: 'ACTIVE',
          version: 1,
          createdAt: new Date(),
          updatedAt: new Date()
        })

        const app = createApp({
          projectRepository,
          testCaseRepository,
          testExecutionRepository,
          testResultRepository,
          bugRepository,
        })

        const response = await request(app)
          .post('/api/v1/test-executions')
          .send({
            id: 'te-1',
            projectId: 'proj-1',
            name: 'Test Execution 1',
            testCaseIds: ['tc-3'], // tc-3 belongs to proj-2
          })

        expect(response.status).toBe(409)
        expect(response.body.code).toBe('PROJECT_INCONSISTENCY')
        expect(response.body.stack).toBeUndefined()
      })
    })

    describe('GET /api/v1/test-executions/:id', () => {
      it('should return test execution when found', async () => {
        const app = createTestAppWithData()

        await request(app)
          .post('/api/v1/test-executions')
          .send({
            id: 'te-1',
            projectId: 'proj-1',
            name: 'Test Execution 1',
            testCaseIds: ['tc-1'],
          })

        const response = await request(app).get('/api/v1/test-executions/te-1')

        expect(response.status).toBe(200)
        expect(response.body.id).toBe('te-1')
        expect(response.body.name).toBe('Test Execution 1')
        expect(response.body.status).toBe('PENDING')
        expect(response.body.testCaseIds).toEqual(['tc-1'])
      })

      it('should return 404 for non-existent test execution', async () => {
        const app = createTestApp()

        const response = await request(app).get('/api/v1/test-executions/non-existent')

        expect(response.status).toBe(404)
        expect(response.body.code).toBe('NOT_FOUND')
        expect(response.body.message).toContain('not found')
      })

      it('should not expose stack trace', async () => {
        const app = createTestApp()

        const response = await request(app).get('/api/v1/test-executions/non-existent')

        expect(response.body.stack).toBeUndefined()
        expect(response.text).not.toContain('stack')
        expect(response.text).not.toContain('at ')
      })
    })

    describe('POST /api/v1/test-executions/:id/start', () => {
      it('should start a PENDING test execution', async () => {
        const app = createTestAppWithData()

        await request(app)
          .post('/api/v1/test-executions')
          .send({
            id: 'te-1',
            projectId: 'proj-1',
            name: 'Test Execution 1',
            testCaseIds: ['tc-1'],
          })

        const response = await request(app).post('/api/v1/test-executions/te-1/start')

        expect(response.status).toBe(200)
        expect(response.body.status).toBe('RUNNING')
        expect(response.body.startedAt).toBeDefined()
      })

      it('should persist the start', async () => {
        const app = createTestAppWithData()

        await request(app)
          .post('/api/v1/test-executions')
          .send({
            id: 'te-1',
            projectId: 'proj-1',
            name: 'Test Execution 1',
            testCaseIds: ['tc-1'],
          })

        await request(app).post('/api/v1/test-executions/te-1/start')

        const response = await request(app).get('/api/v1/test-executions/te-1')
        expect(response.body.status).toBe('RUNNING')
        expect(response.body.startedAt).toBeDefined()
      })

      it('should set startedAt if not already set', async () => {
        const app = createTestAppWithData()

        await request(app)
          .post('/api/v1/test-executions')
          .send({
            id: 'te-1',
            projectId: 'proj-1',
            name: 'Test Execution 1',
            testCaseIds: ['tc-1'],
          })

        const startResponse = await request(app).post('/api/v1/test-executions/te-1/start')
        const firstStartedAt = startResponse.body.startedAt

        // Start again - should preserve original startedAt
        await request(app).post('/api/v1/test-executions/te-1/start')
        const response = await request(app).get('/api/v1/test-executions/te-1')

        expect(response.body.startedAt).toBe(firstStartedAt)
      })

      it('should reject start when not PENDING', async () => {
        const app = createTestAppWithData()

        await request(app)
          .post('/api/v1/test-executions')
          .send({
            id: 'te-1',
            projectId: 'proj-1',
            name: 'Test Execution 1',
            testCaseIds: ['tc-1'],
          })

        // Start the execution
        await request(app).post('/api/v1/test-executions/te-1/start')

        // Try to start again
        const response = await request(app).post('/api/v1/test-executions/te-1/start')

        expect(response.status).toBe(409)
        expect(response.body.code).toBe('INVALID_STATE_TRANSITION')
      })

      it('should reject start on COMPLETED execution', async () => {
        const app = createTestAppWithData()

        await request(app)
          .post('/api/v1/test-executions')
          .send({
            id: 'te-1',
            projectId: 'proj-1',
            name: 'Test Execution 1',
            testCaseIds: ['tc-1'],
          })

        // Start and complete
        await request(app).post('/api/v1/test-executions/te-1/start')
        await request(app).post('/api/v1/test-executions/te-1/complete')

        // Try to start again
        const response = await request(app).post('/api/v1/test-executions/te-1/start')

        expect(response.status).toBe(409)
        expect(response.body.code).toBe('INVALID_STATE_TRANSITION')
      })

      it('should throw NotFoundError for non-existent execution', async () => {
        const app = createTestApp()

        const response = await request(app).post('/api/v1/test-executions/non-existent/start')

        expect(response.status).toBe(404)
        expect(response.body.code).toBe('NOT_FOUND')
      })
    })

    describe('POST /api/v1/test-executions/:id/complete', () => {
      it('should complete a RUNNING test execution', async () => {
        const app = createTestAppWithData()

        await request(app)
          .post('/api/v1/test-executions')
          .send({
            id: 'te-1',
            projectId: 'proj-1',
            name: 'Test Execution 1',
            testCaseIds: ['tc-1'],
          })

        await request(app).post('/api/v1/test-executions/te-1/start')

        const response = await request(app).post('/api/v1/test-executions/te-1/complete')

        expect(response.status).toBe(200)
        expect(response.body.status).toBe('COMPLETED')
        expect(response.body.completedAt).toBeDefined()
        expect(response.body.aggregatedResult).toBeDefined()
      })

      it('should set aggregatedResult to SKIP when no results', async () => {
        const app = createTestAppWithData()

        await request(app)
          .post('/api/v1/test-executions')
          .send({
            id: 'te-1',
            projectId: 'proj-1',
            name: 'Test Execution 1',
            testCaseIds: ['tc-1'],
          })

        await request(app).post('/api/v1/test-executions/te-1/start')

        const response = await request(app).post('/api/v1/test-executions/te-1/complete')

        expect(response.status).toBe(200)
        expect(response.body.status).toBe('COMPLETED')
        expect(response.body.aggregatedResult).toBe('SKIP')
        expect(response.body.completedAt).toBeDefined()
      })

      it('should reject complete when not RUNNING', async () => {
        const app = createTestAppWithData()

        await request(app)
          .post('/api/v1/test-executions')
          .send({
            id: 'te-1',
            projectId: 'proj-1',
            name: 'Test Execution 1',
            testCaseIds: ['tc-1'],
          })

        // Try to complete from PENDING
        const response = await request(app).post('/api/v1/test-executions/te-1/complete')

        expect(response.status).toBe(409)
        expect(response.body.code).toBe('INVALID_STATE_TRANSITION')
      })

      it('should reject complete on COMPLETED execution', async () => {
        const app = createTestAppWithData()

        await request(app)
          .post('/api/v1/test-executions')
          .send({
            id: 'te-1',
            projectId: 'proj-1',
            name: 'Test Execution 1',
            testCaseIds: ['tc-1'],
          })

        await request(app).post('/api/v1/test-executions/te-1/start')
        await request(app).post('/api/v1/test-executions/te-1/complete')

        const response = await request(app).post('/api/v1/test-executions/te-1/complete')

        expect(response.status).toBe(409)
        expect(response.body.code).toBe('INVALID_STATE_TRANSITION')
      })

      it('should set completedAt timestamp', async () => {
        const app = createTestAppWithData()

        await request(app)
          .post('/api/v1/test-executions')
          .send({
            id: 'te-1',
            projectId: 'proj-1',
            name: 'Test Execution 1',
            testCaseIds: ['tc-1'],
          })

        await request(app).post('/api/v1/test-executions/te-1/start')

        const response = await request(app).post('/api/v1/test-executions/te-1/complete')

        expect(response.body.completedAt).toBeDefined()
      })

      it('should reject complete on non-existent execution', async () => {
        const app = createTestApp()

        const response = await request(app).post('/api/v1/test-executions/non-existent/complete')

        expect(response.status).toBe(404)
        expect(response.body.code).toBe('NOT_FOUND')
      })
    })

    describe('Isolation Between App Instances', () => {
      it('should not share state between app instances', async () => {
        const deps1 = {
          projectRepository: new ProjectRepository(),
          testCaseRepository: new TestCaseRepository(),
          testExecutionRepository: new TestExecutionRepository(),
          testResultRepository: new TestResultRepository(),
          bugRepository: new BugRepository(),
        }

        const deps2 = {
          projectRepository: new ProjectRepository(),
          testCaseRepository: new TestCaseRepository(),
          testExecutionRepository: new TestExecutionRepository(),
          testResultRepository: new TestResultRepository(),
          bugRepository: new BugRepository(),
        }

        // Set up test data in app1's repositories
        deps1.projectRepository.create({
          id: 'proj-1',
          name: 'Test Project',
          status: 'ACTIVE',
          createdAt: new Date(),
          updatedAt: new Date()
        })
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
          updatedAt: new Date()
        })

        const app1 = createApp(deps1)
        const app2 = createApp(deps2)

        await request(app1).post('/api/v1/test-executions').send({
          id: 'te-1',
          projectId: 'proj-1',
          name: 'Test Execution 1',
          testCaseIds: ['tc-1'],
        })

        // Verify execution exists in app1
        const response1 = await request(app1).get('/api/v1/test-executions/te-1')
        expect(response1.status).toBe(200)
        expect(response1.body.id).toBe('te-1')

        // Verify execution does not exist in app2
        const response2 = await request(app2).get('/api/v1/test-executions/te-1')
        expect(response2.status).toBe(404)
        expect(response2.body.code).toBe('NOT_FOUND')
      })
    })
  })
})
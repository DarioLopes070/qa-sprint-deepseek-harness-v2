/**
 * QA Sprint - Test Case Routes
 * HTTP routes for TestCase entity operations.
 */

import { Router, Response, Request, NextFunction } from 'express';
import { TestCaseService, ProjectService } from '../services';
import { TestCase, TestCaseStatus, TestCasePriority } from '../types';
import { NotFoundError, DuplicateIdError, InvalidReferenceError } from '../errors';

export function createTestCaseRouter(
  testCaseService: TestCaseService,
  projectService: ProjectService
): Router {
  const router = Router();

  // POST /api/v1/projects/:projectId/test-cases
  router.post('/projects/:projectId/test-cases', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const projectId = req.params.projectId as string;
      const { id, title, description, steps, expectedResult, priority, status, version, projectId: bodyProjectId } = req.body;

      // Check project exists first
      const project = projectService.findById(projectId);
      if (!project) {
        return res.status(404).json({
          code: 'NOT_FOUND',
          message: `Project with id '${projectId}' not found`,
        });
      }

      // Basic validation
      if (!id || typeof id !== 'string' || id.trim() === '') {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'Field "id" is required and must be a non-empty string',
        });
      }

      if (!title || typeof title !== 'string' || title.trim() === '') {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'Field "title" is required and must be a non-empty string',
        });
      }

      if (!steps || !Array.isArray(steps) || steps.length === 0) {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'Field "steps" is required and must be a non-empty array',
        });
      }

      // Validate each step
      for (const step of steps) {
        if (
          typeof step !== 'object' ||
          step === null ||
          typeof step.stepNumber !== 'number' ||
          typeof step.action !== 'string' ||
          typeof step.expected !== 'string'
        ) {
          return res.status(400).json({
            code: 'VALIDATION_ERROR',
            message: 'Each step must be an object with stepNumber (number), action (string), and expected (string)',
          });
        }
      }

      if (!expectedResult || typeof expectedResult !== 'string' || expectedResult.trim() === '') {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'Field "expectedResult" is required and must be a non-empty string',
        });
      }

      if (priority !== undefined && typeof priority === 'string') {
        const validPriorities = ['LOW', 'MEDIUM', 'HIGH'];
        if (!validPriorities.includes(priority)) {
          return res.status(400).json({
            code: 'VALIDATION_ERROR',
            message: `Field "priority" must be one of: ${validPriorities.join(', ')}`,
          });
        }
      }

      if (status !== undefined && typeof status === 'string') {
        const validStatuses = ['ACTIVE', 'DEPRECATED'];
        if (!['ACTIVE', 'DEPRECATED'].includes(status)) {
          return res.status(400).json({
            code: 'VALIDATION_ERROR',
            message: `Field "status" must be one of: ACTIVE, DEPRECATED`,
          });
        }
      }

      if (version !== undefined && (typeof version !== 'number' || !Number.isInteger(version) || version < 1)) {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'Field "version" must be a positive integer',
        });
      }

      // Validate projectId in body matches path param if provided
      if (bodyProjectId !== undefined && typeof bodyProjectId === 'string' && bodyProjectId.trim() !== '') {
        if (bodyProjectId !== projectId) {
          return res.status(400).json({
            code: 'VALIDATION_ERROR',
            message: 'Field "projectId" in body must match the projectId in the URL path',
          });
        }
      }

      const testCase = testCaseService.create(
        id.trim(),
        title.trim(),
        projectId,
        steps,
        expectedResult.trim(),
        priority,
        description?.trim(),
        status,
        version
      );

      return res.status(201).json(testCase);
    } catch (err) {
      next(err);
    }
  });

  // GET /api/v1/projects/:projectId/test-cases
  router.get('/projects/:projectId/test-cases', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const projectId = req.params.projectId as string;

      // Check project exists first
      const project = projectService.findById(projectId);
      if (!project) {
        return res.status(404).json({
          code: 'NOT_FOUND',
          message: `Project with id '${projectId}' not found`,
        });
      }

      const testCases = testCaseService.findByProjectId(projectId);

      return res.status(200).json(testCases);
    } catch (err) {
      next(err);
    }
  });

  // GET /api/v1/test-cases/:id
  router.get('/test-cases/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;

      const testCase = testCaseService.findById(id);

      if (!testCase) {
        return res.status(404).json({
          code: 'NOT_FOUND',
          message: `TestCase with id '${id}' not found`,
        });
      }

      return res.status(200).json(testCase);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
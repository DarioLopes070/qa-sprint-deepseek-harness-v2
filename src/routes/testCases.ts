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

  // PATCH /api/v1/test-cases/:id
  router.patch('/test-cases/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      const body = req.body;

      // Validate body is not empty
      if (!body || Object.keys(body).length === 0) {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'Request body cannot be empty',
        });
      }

      // Check for unknown fields
      const allowedFields = ['title', 'description', 'steps', 'expectedResult', 'priority', 'status', 'version'];
      const unknownFields = Object.keys(body).filter(key => !allowedFields.includes(key));
      if (unknownFields.length > 0) {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: `Unknown fields: ${unknownFields.join(', ')}`,
        });
      }

      // Validate immutable fields
      if (body.id !== undefined) {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'Field "id" is immutable',
        });
      }
      if (body.projectId !== undefined) {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'Field "projectId" is immutable',
        });
      }
      if (body.createdAt !== undefined) {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'Field "createdAt" is immutable',
        });
      }
      if (body.updatedAt !== undefined) {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'Field "updatedAt" is immutable',
        });
      }

      // Validate version if provided
      if (body.version !== undefined) {
        if (typeof body.version !== 'number' || !Number.isInteger(body.version) || body.version < 1) {
          return res.status(400).json({
            code: 'VALIDATION_ERROR',
            message: 'Field "version" must be a positive integer',
          });
        }
      }

      // Validate status if provided
      if (body.status !== undefined) {
        const validStatuses = ['ACTIVE', 'DEPRECATED'];
        if (!validStatuses.includes(body.status)) {
          return res.status(400).json({
            code: 'VALIDATION_ERROR',
            message: 'Field "status" must be one of: ACTIVE, DEPRECATED',
          });
        }
      }

      // Validate steps if provided
      if (body.steps !== undefined) {
        if (!Array.isArray(body.steps) || body.steps.length === 0) {
          return res.status(400).json({
            code: 'VALIDATION_ERROR',
            message: 'Field "steps" must be a non-empty array',
          });
        }
        for (const step of body.steps) {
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
      }

      // Validate title if provided
      if (body.title !== undefined) {
        if (typeof body.title !== 'string' || body.title.trim() === '') {
          return res.status(400).json({
            code: 'VALIDATION_ERROR',
            message: 'Field "title" must be a non-empty string',
          });
        }
      }

      // Validate expectedResult if provided
      if (body.expectedResult !== undefined) {
        if (typeof body.expectedResult !== 'string' || body.expectedResult.trim() === '') {
          return res.status(400).json({
            code: 'VALIDATION_ERROR',
            message: 'Field "expectedResult" must be a non-empty string',
          });
        }
      }

      // Validate priority if provided
      if (body.priority !== undefined) {
        const validPriorities = ['LOW', 'MEDIUM', 'HIGH'];
        if (!validPriorities.includes(body.priority)) {
          return res.status(400).json({
            code: 'VALIDATION_ERROR',
            message: 'Field "priority" must be one of: LOW, MEDIUM, HIGH',
          });
        }
      }

      // Validate description if provided
      if (body.description !== undefined && typeof body.description !== 'string') {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'Field "description" must be a string',
        });
      }

      // Validate version if provided
      if (body.version !== undefined) {
        if (typeof body.version !== 'number' || !Number.isInteger(body.version) || body.version < 1) {
          return res.status(400).json({
            code: 'VALIDATION_ERROR',
            message: 'Field "version" must be a positive integer',
          });
        }
      }

      const testCase = testCaseService.update(id, body);

      return res.status(200).json(testCase);
    } catch (err) {
      next(err);
    }
  });

  // PATCH /api/v1/test-cases/:id/status
  router.patch('/test-cases/:id/status', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;

      // Validate body is not empty and contains only status
      if (!req.body || Object.keys(req.body).length === 0) {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'Request body cannot be empty',
        });
      }

      if (Object.keys(req.body).length !== 1 || req.body.status === undefined) {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'Body must contain only the "status" field',
        });
      }

      const status = req.body.status;

      // Validate status
      const validStatuses = ['ACTIVE', 'DEPRECATED'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'Field "status" must be one of: ACTIVE, DEPRECATED',
        });
      }

      const testCase = testCaseService.updateStatus(id, status);

      return res.status(200).json(testCase);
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
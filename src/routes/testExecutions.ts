/**
 * QA Sprint - Test Execution Routes
 * HTTP routes for TestExecution entity lifecycle operations.
 */

import { Router, Response, Request, NextFunction } from 'express';
import { TestExecutionService } from '../services';
import { TestExecution, TestExecutionStatus } from '../types';
import { NotFoundError, InvalidStateTransitionError } from '../errors';

export function createTestExecutionRouter(testExecutionService: TestExecutionService): Router {
  const router = Router();

  // POST /api/v1/test-executions
  router.post('/', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id, projectId, name, testCaseIds, description, environment, aggregatedResult } = req.body;

      // Basic validation
      if (!id || typeof id !== 'string' || id.trim() === '') {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'Field "id" is required and must be a non-empty string',
        });
      }

      if (!projectId || typeof projectId !== 'string' || projectId.trim() === '') {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'Field "projectId" is required and must be a non-empty string',
        });
      }

      if (!name || typeof name !== 'string' || name.trim() === '') {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'Field "name" is required and must be a non-empty string',
        });
      }

      if (!testCaseIds || !Array.isArray(testCaseIds)) {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'Field "testCaseIds" is required and must be an array',
        });
      }

      if (aggregatedResult !== undefined) {
        const validResults = ['PASS', 'FAIL', 'SKIP'];
        if (!['PASS', 'FAIL', 'SKIP'].includes(aggregatedResult)) {
          return res.status(400).json({
            code: 'VALIDATION_ERROR',
            message: `Field "aggregatedResult" must be one of: PASS, FAIL, SKIP`,
          });
        }
      }

      const execution = await testExecutionService.create(
        id.trim(),
        projectId.trim(),
        name.trim(),
        testCaseIds,
        description?.trim(),
        environment?.trim(),
        aggregatedResult
      );

      return res.status(201).json(execution);
    } catch (err) {
      next(err);
    }
  });

  // GET /api/v1/test-executions/:id
  router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;

      const execution = testExecutionService.findById(id);

      if (!execution) {
        return res.status(404).json({
          code: 'NOT_FOUND',
          message: `TestExecution with id '${id}' not found`,
        });
      }

      return res.status(200).json(execution);
    } catch (err) {
      next(err);
    }
  });

  // POST /api/v1/test-executions/:id/start
  router.post('/:id/start', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;

      const execution = testExecutionService.start(id);

      return res.status(200).json(execution);
    } catch (err) {
      next(err);
    }
  });

  // POST /api/v1/test-executions/:id/complete
  router.post('/:id/complete', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;

      const execution = testExecutionService.complete(id);

      return res.status(200).json(execution);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
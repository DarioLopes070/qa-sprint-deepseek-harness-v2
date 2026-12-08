/**
 * QA Sprint - Test Result Routes
 * HTTP routes for TestResult entity operations.
 */

import { Router, Response, Request, NextFunction } from 'express';
import { TestResultService, TestExecutionService } from '../services';
import { TestResult, TestResultStatus } from '../types';
import { NotFoundError, InvalidStateTransitionError } from '../errors';

export function createTestResultRouter(
  testResultService: TestResultService,
  testExecutionService: TestExecutionService
): Router {
  const router = Router();

  // POST /api/v1/test-executions/:executionId/results
  router.post('/:executionId/results', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const executionId = req.params.executionId as string;
      const { id, testCaseId, testCaseVersion, result, errorMessage, executionTimeMs } = req.body;

      // Check execution exists first
      const execution = testExecutionService.findById(executionId);
      if (!execution) {
        return res.status(404).json({
          code: 'NOT_FOUND',
          message: `TestExecution with id '${executionId}' not found`,
        });
      }

      // Basic validation
      if (!id || typeof id !== 'string' || id.trim() === '') {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'Field "id" is required and must be a non-empty string',
        });
      }

      if (!testCaseId || typeof testCaseId !== 'string' || testCaseId.trim() === '') {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'Field "testCaseId" is required and must be a non-empty string',
        });
      }

      if (testCaseVersion === undefined || testCaseVersion === null || typeof testCaseVersion !== 'number') {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'Field "testCaseVersion" is required and must be a number',
        });
      }

      if (!result || typeof result !== 'string') {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'Field "result" is required and must be a string',
        });
      }

      const validResults = ['PASS', 'FAIL', 'SKIP'];
      if (!validResults.includes(result)) {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: `Field "result" must be one of: PASS, FAIL, SKIP`,
        });
      }

      if (errorMessage !== undefined && typeof errorMessage !== 'string') {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'Field "errorMessage" must be a string',
        });
      }

      if (executionTimeMs !== undefined && executionTimeMs !== null) {
        if (typeof executionTimeMs !== 'number' || !Number.isFinite(executionTimeMs)) {
          return res.status(400).json({
            code: 'VALIDATION_ERROR',
            message: 'Field "executionTimeMs" must be a finite number',
          });
        }

        if (executionTimeMs < 0) {
          return res.status(400).json({
            code: 'VALIDATION_ERROR',
            message: 'Field "executionTimeMs" must be non-negative',
          });
        }
      }

      const testResult = testResultService.create(
        id.trim(),
        testCaseId.trim(),
        executionId,
        testCaseVersion,
        result as TestResultStatus,
        errorMessage?.trim(),
        executionTimeMs
      );

      return res.status(201).json(testResult);
    } catch (err) {
      next(err);
    }
  });

  // GET /api/v1/test-executions/:executionId/results
  router.get('/:executionId/results', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const executionId = req.params.executionId as string;

      // Check execution exists first
      const execution = testExecutionService.findById(executionId);
      if (!execution) {
        return res.status(404).json({
          code: 'NOT_FOUND',
          message: `TestExecution with id '${executionId}' not found`,
        });
      }

      const results = testResultService.findByExecutionId(executionId);

      return res.status(200).json(results);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
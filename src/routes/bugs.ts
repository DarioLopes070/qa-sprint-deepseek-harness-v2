/**
 * QA Sprint - Bug Routes
 * HTTP routes for Bug entity operations.
 */

import { Router, Response, Request, NextFunction } from 'express';
import { BugService, ProjectService } from '../services';
import { Bug, BugSeverity, BugStatus } from '../types';
import { NotFoundError, DuplicateIdError, InvalidReferenceError, ProjectInconsistencyError, InvalidStateTransitionError } from '../errors';

export function createBugRouter(
  bugService: BugService,
  projectService: ProjectService
): Router {
  const router = Router();

  // POST /api/v1/projects/:projectId/bugs
  router.post('/projects/:projectId/bugs', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const projectId = req.params.projectId as string;
      const { id, title, description, severity, status, linkedTestCaseId, linkedTestExecutionId, projectId: bodyProjectId } = req.body;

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

      if (!description || typeof description !== 'string' || description.trim() === '') {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'Field "description" is required and must be a non-empty string',
        });
      }

      // Validate severity if provided
      if (severity !== undefined && typeof severity === 'string') {
        const validSeverities = ['LOW', 'MEDIUM', 'HIGH'];
        if (!validSeverities.includes(severity)) {
          return res.status(400).json({
            code: 'VALIDATION_ERROR',
            message: `Field "severity" must be one of: ${validSeverities.join(', ')}`,
          });
        }
      }

      // Validate status if provided
      if (status !== undefined && typeof status === 'string') {
        const validStatuses = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
        if (!validStatuses.includes(status)) {
          return res.status(400).json({
            code: 'VALIDATION_ERROR',
            message: `Field "status" must be one of: ${validStatuses.join(', ')}`,
          });
        }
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

      // Validate linkedTestCaseId if provided
      if (linkedTestCaseId !== undefined && typeof linkedTestCaseId === 'string' && linkedTestCaseId.trim() !== '') {
        // Validation will be done in service
      }

      // Validate linkedTestExecutionId if provided
      if (linkedTestExecutionId !== undefined && typeof linkedTestExecutionId === 'string' && linkedTestExecutionId.trim() !== '') {
        // Validation will be done in service
      }

      const bug = bugService.create(
        id.trim(),
        projectId,
        title.trim(),
        description.trim(),
        severity as BugSeverity | undefined,
        status as BugStatus | undefined,
        linkedTestCaseId?.trim(),
        linkedTestExecutionId?.trim()
      );

      return res.status(201).json(bug);
    } catch (err) {
      next(err);
    }
  });

  // GET /api/v1/projects/:projectId/bugs
  router.get('/projects/:projectId/bugs', async (req: Request, res: Response, next: NextFunction) => {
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

      const bugs = bugService.findByProjectId(projectId);

      return res.status(200).json(bugs);
    } catch (err) {
      next(err);
    }
  });

  // GET /api/v1/bugs/:id
  router.get('/bugs/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;

      const bug = bugService.findById(id);

      if (!bug) {
        return res.status(404).json({
          code: 'NOT_FOUND',
          message: `Bug with id '${id}' not found`,
        });
      }

      return res.status(200).json(bug);
    } catch (err) {
      next(err);
    }
  });

  // PATCH /api/v1/projects/:projectId/bugs/:id
  router.patch('/projects/:projectId/bugs/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const projectId = req.params.projectId as string;
      const id = req.params.id as string;

      // Check project exists first
      const project = projectService.findById(projectId);
      if (!project) {
        return res.status(404).json({
          code: 'NOT_FOUND',
          message: `Project with id '${projectId}' not found`,
        });
      }

      // Extract only allowed mutable fields from body
      const allowedFields = ['title', 'description', 'severity', 'linkedTestCaseId', 'linkedTestExecutionId'];
      const bodyKeys = Object.keys(req.body);
      const unknownFields = bodyKeys.filter(key => !allowedFields.includes(key));
      if (unknownFields.length > 0) {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: `Unknown fields: ${unknownFields.join(', ')}`,
        });
      }

      // Check if body has at least one mutable field
      const hasMutableField = allowedFields.some(key => key in req.body);
      if (!hasMutableField) {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'At least one mutable field must be provided',
        });
      }

      // Check for immutable fields in body
      const immutableFields = ['id', 'projectId', 'createdAt', 'updatedAt', 'status'];
      const immutableFieldsInBody = immutableFields.filter(key => key in req.body);
      if (immutableFieldsInBody.length > 0) {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: `Immutable fields cannot be modified: ${immutableFieldsInBody.join(', ')}`,
        });
      }

      const { title, description, severity, linkedTestCaseId, linkedTestExecutionId } = req.body;

      // Validate title if provided
      if (title !== undefined) {
        if (typeof title !== 'string' || title.trim() === '') {
          return res.status(400).json({
            code: 'VALIDATION_ERROR',
            message: 'Field "title" must be a non-empty string',
          });
        }
      }

      // Validate description if provided
      if (description !== undefined) {
        if (typeof description !== 'string' || description.trim() === '') {
          return res.status(400).json({
            code: 'VALIDATION_ERROR',
            message: 'Field "description" must be a non-empty string',
          });
        }
      }

      // Validate severity if provided
      if (severity !== undefined) {
        const validSeverities = ['LOW', 'MEDIUM', 'HIGH'];
        if (!validSeverities.includes(severity)) {
          return res.status(400).json({
            code: 'VALIDATION_ERROR',
            message: `Field "severity" must be one of: ${validSeverities.join(', ')}`,
          });
        }
      }

      // Validate linkedTestCaseId if provided
      if (linkedTestCaseId !== undefined) {
        if (linkedTestCaseId !== null) {
          if (typeof linkedTestCaseId !== 'string' || linkedTestCaseId.trim() === '') {
            return res.status(400).json({
              code: 'VALIDATION_ERROR',
              message: 'Field "linkedTestCaseId" must be a non-empty string or null',
            });
          }
        }
      }

      // Validate linkedTestExecutionId if provided
      if (linkedTestExecutionId !== undefined) {
        if (linkedTestExecutionId !== null) {
          if (typeof linkedTestExecutionId !== 'string' || linkedTestExecutionId.trim() === '') {
            return res.status(400).json({
              code: 'VALIDATION_ERROR',
              message: 'Field "linkedTestExecutionId" must be a non-empty string or null',
            });
          }
        }
      }

      const updatedBug = bugService.update(id, projectId, {
        title: title?.trim(),
        description: description?.trim(),
        severity: severity as BugSeverity | undefined,
        linkedTestCaseId: linkedTestCaseId === null ? null : (linkedTestCaseId?.trim()),
        linkedTestExecutionId: linkedTestExecutionId === null ? null : (linkedTestExecutionId?.trim()),
      });

      return res.status(200).json(updatedBug);
    } catch (err) {
      next(err);
    }
  });

  // PATCH /api/v1/projects/:projectId/bugs/:id/status
  router.patch('/projects/:projectId/bugs/:id/status', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const projectId = req.params.projectId as string;
      const id = req.params.id as string;

      // Check project exists first
      const project = projectService.findById(projectId);
      if (!project) {
        return res.status(404).json({
          code: 'NOT_FOUND',
          message: `Project with id '${projectId}' not found`,
        });
      }

      // Validate body has only status field
      const bodyKeys = Object.keys(req.body);
      if (bodyKeys.length === 0) {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'Body cannot be empty',
        });
      }

      const unknownFields = bodyKeys.filter(key => key !== 'status');
      if (unknownFields.length > 0) {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: `Unknown fields: ${unknownFields.join(', ')}`,
        });
      }

      const { status } = req.body;

      // Validate status
      const validStatuses = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
      if (status === undefined || !validStatuses.includes(status)) {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: `Field "status" must be one of: ${validStatuses.join(', ')}`,
        });
      }

      const updatedBug = bugService.updateStatus(id, projectId, status as BugStatus);

      return res.status(200).json(updatedBug);
    } catch (err) {
      if (err instanceof InvalidStateTransitionError) {
        return res.status(400).json({
          code: err.code,
          message: err.message,
          details: err.details,
        });
      }
      next(err);
    }
  });

  return router;
}

/**
 * QA Sprint - Project Routes
 * HTTP routes for Project entity operations.
 */

import { Router, Response, Request, NextFunction } from 'express';
import { ProjectService } from '../services';
import { Project, ProjectStatus } from '../types';
import { NotFoundError, DuplicateIdError } from '../errors';

export function createProjectRouter(projectService: ProjectService): Router {
  const router = Router();

  // POST /api/v1/projects
  router.post('/', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id, name, description, status } = req.body;

      // Basic validation
      if (!id || typeof id !== 'string' || id.trim() === '') {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'Field "id" is required and must be a non-empty string',
        });
      }

      if (!name || typeof name !== 'string' || name.trim() === '') {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'Field "name" is required and must be a non-empty string',
        });
      }

      if (status !== undefined && status !== 'ACTIVE' && status !== 'ARCHIVED') {
        return res.status(400).json({
          code: 'VALIDATION_ERROR',
          message: 'Field "status" must be either "ACTIVE" or "ARCHIVED"',
        });
      }

      const project = projectService.create(
        id.trim(),
        name.trim(),
        description?.trim(),
        (status as ProjectStatus) || 'ACTIVE'
      );

      return res.status(201).json(project);
    } catch (err) {
      next(err);
    }
  });

  // GET /api/v1/projects
  router.get('/', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const projects = projectService.findAll();
      return res.status(200).json(projects);
    } catch (err) {
      next(err);
    }
  });

  // GET /api/v1/projects/:id
  router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id as string;
      const project = projectService.findById(id);

      if (!project) {
        return res.status(404).json({
          code: 'NOT_FOUND',
          message: `Project with id '${id}' not found`,
        });
      }

      return res.status(200).json(project);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
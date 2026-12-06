/**
 * QA Sprint - Health Check Route
 * Provides a simple health check endpoint.
 */

import { Router, Response } from 'express';

export const healthRouter = Router();

healthRouter.get('/', (_req, res: Response) => {
  res.status(200).json({
    status: 'ok',
  });
});
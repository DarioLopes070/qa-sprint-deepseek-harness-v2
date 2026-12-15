/**
 * QA Sprint - HTTP Application Factory
 * Creates and configures the Express application with injected dependencies.
 */

import express, { Application, Request, Response, NextFunction } from 'express';
import {
  ProjectRepository,
  TestCaseRepository,
  TestExecutionRepository,
  TestResultRepository,
  BugRepository,
} from './repositories';
import {
  ProjectService,
  TestCaseService,
  TestExecutionService,
  TestResultService,
  BugService,
} from './services';
import { errorHandler } from './middlewares/errorHandler';
import { healthRouter } from './routes/health';
import { createProjectRouter } from './routes/projects';
import { createTestExecutionRouter } from './routes/testExecutions';
import { createTestResultRouter } from './routes/testResults';
import { createTestCaseRouter } from './routes/testCases';
import { createBugRouter } from './routes/bugs';
import { NotFoundError } from './errors';

export interface AppDependencies {
  projectRepository: ProjectRepository;
  testCaseRepository: TestCaseRepository;
  testExecutionRepository: TestExecutionRepository;
  testResultRepository: TestResultRepository;
  bugRepository: BugRepository;
}

export function createApp(deps: AppDependencies): Application {
  const app = express();

  // Body parser for JSON
  app.use(express.json());

  // Initialize services with injected repositories
  const projectService = new ProjectService(deps.projectRepository);
  const testCaseService = new TestCaseService(deps.testCaseRepository, deps.projectRepository);
  const testExecutionService = new TestExecutionService(
    deps.testExecutionRepository,
    deps.testCaseRepository,
    deps.projectRepository,
    deps.testResultRepository
  );
  const testResultService = new TestResultService(
    deps.testResultRepository,
    deps.testCaseRepository,
    deps.testExecutionRepository
  );
  const bugService = new BugService(
    deps.bugRepository,
    deps.projectRepository,
    deps.testCaseRepository,
    deps.testExecutionRepository
  );

  // Attach services to app for potential future use
  (app as any).services = {
    projectService,
    testCaseService,
    testExecutionService,
    testResultService,
    bugService,
  };

  // Routes
  app.use('/health', healthRouter);
  app.use('/api/v1/projects', createProjectRouter(projectService));
  app.use('/api/v1/test-executions', createTestExecutionRouter(testExecutionService));
  app.use('/api/v1/test-executions', createTestResultRouter(testResultService, testExecutionService));
  app.use('/api/v1', createTestCaseRouter(testCaseService, projectService));
  app.use('/api/v1', createBugRouter(bugService, projectService));

  // 404 handler for unknown routes
  app.use((_req: Request, _res: Response, next: NextFunction) => {
    next(new NotFoundError('Route', 'unknown'));
  });

  // Centralized error handler
  app.use(errorHandler);

  return app;
}
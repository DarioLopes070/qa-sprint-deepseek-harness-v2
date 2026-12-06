/**
 * QA Sprint - HTTP Server Entry Point
 * Initializes and starts the HTTP server with injected dependencies.
 */

import { createApp } from './app';
import {
  ProjectRepository,
  TestCaseRepository,
  TestExecutionRepository,
  TestResultRepository,
  BugRepository,
} from './repositories';

function createDefaultDependencies() {
  return {
    projectRepository: new ProjectRepository(),
    testCaseRepository: new TestCaseRepository(),
    testExecutionRepository: new TestExecutionRepository(),
    testResultRepository: new TestResultRepository(),
    bugRepository: new BugRepository(),
  };
}

function main(): void {
  const port = parseInt(process.env.PORT || '3000', 10);
  const host = process.env.HOST || '0.0.0.0';

  const deps = createDefaultDependencies();
  const app = createApp(deps);

  const server = app.listen(port, host, () => {
    console.log(`QA Sprint HTTP server listening on ${host}:${port}`);
  });

  // Graceful shutdown
  const shutdown = (signal: string) => {
    console.log(`${signal} received, shutting down gracefully...`);
    server.close(() => {
      console.log('HTTP server closed');
      process.exit(0);
    });

    // Force close after 10 seconds
    setTimeout(() => {
      console.error('Forced shutdown after timeout');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

main();
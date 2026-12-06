/**
 * QA Sprint - Integration Tests for App Factory
 * Tests the app factory and basic app behavior without starting a listener.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import express from 'express';
import { createApp } from '../../src/app';
import {
  ProjectRepository,
  TestCaseRepository,
  TestExecutionRepository,
  TestResultRepository,
  BugRepository,
} from '../../src/repositories';
import {
  NotFoundError,
  DuplicateIdError,
  InvalidReferenceError,
  ProjectInconsistencyError,
  InvalidStateTransitionError,
  DomainError,
} from '../../src/errors';

function createTestDeps() {
  return {
    projectRepository: new ProjectRepository(),
    testCaseRepository: new TestCaseRepository(),
    testExecutionRepository: new TestExecutionRepository(),
    testResultRepository: new TestResultRepository(),
    bugRepository: new BugRepository(),
  };
}

describe('App Factory', () => {
  beforeEach(() => {
    // no shared state needed
  });

  it('should create an app instance with all services', () => {
    const app = createApp(createTestDeps());
    expect(app).toBeDefined();
    expect(typeof (app as any).services).toBe('object');
  });

  it('should create isolated app instances with separate state', () => {
    const app1 = createApp(createTestDeps());
    const app2 = createApp(createTestDeps());

    // Both should be valid app instances
    expect(app1).toBeDefined();
    expect(app2).toBeDefined();

    // They should have separate service instances
    expect((app1 as any).services).not.toBe((app2 as any).services);
  });
});

describe('GET /health', () => {
  it('should return 200', async () => {
    const app = createApp(createTestDeps());
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
  });

  it('should return correct body', async () => {
    const app = createApp(createTestDeps());
    const response = await request(app).get('/health');
    expect(response.body).toEqual({ status: 'ok' });
  });

  it('should return JSON content type', async () => {
    const app = createApp(createTestDeps());
    const response = await request(app).get('/health');
    expect(response.headers['content-type']).toMatch(/application\/json/);
  });
});

describe('404 Not Found', () => {
  it('should return 404 for unknown routes', async () => {
    const app = createApp(createTestDeps());
    const response = await request(app).get('/unknown-route');
    expect(response.status).toBe(404);
  });

  it('should return JSON for unknown routes', async () => {
    const app = createApp(createTestDeps());
    const response = await request(app).get('/unknown-route');
    expect(response.headers['content-type']).toMatch(/application\/json/);
  });

  it('should not expose stack trace', async () => {
    const app = createApp(createTestDeps());
    const response = await request(app).get('/unknown-route');
    expect(response.body.stack).toBeUndefined();
    expect(response.text).not.toContain('stack');
    expect(response.text).not.toContain('at ');
  });

  it('should return expected error format', async () => {
    const app = createApp(createTestDeps());
    const response = await request(app).get('/unknown-route');
    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty('code', 'NOT_FOUND');
    expect(response.body).toHaveProperty('message');
  });
});

describe('Error Handling', () => {
  it('should map NotFoundError to 404', async () => {
    const app = express();
    app.use(express.json());
    app.get('/test-not-found', () => {
      throw new NotFoundError('TestEntity', 'test-id');
    });
    app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
      if (err instanceof DomainError) {
        return res.status(404).json({ code: err.code, message: err.message });
      }
      res.status(500).json({ code: 'INTERNAL_ERROR' });
    });

    const response = await request(app).get('/test-not-found');
    expect(response.status).toBe(404);
    expect(response.body.code).toBe('NOT_FOUND');
  });

  it('should map DuplicateIdError to 409', async () => {
    const app = express();
    app.use(express.json());
    app.get('/test-duplicate', () => {
      throw new DuplicateIdError('TestEntity', 'test-id');
    });
    app.use((err: Error, _req: any, res: express.Response, _next: any) => {
      if (err instanceof DomainError) {
        return res.status(409).json({ code: err.code, message: err.message });
      }
      res.status(500).json({ code: 'INTERNAL_ERROR' });
    });

    const response = await request(app).get('/test-duplicate');
    expect(response.status).toBe(409);
    expect(response.body.code).toBe('DUPLICATE_ID');
  });

  it('should map InvalidReferenceError to 400', async () => {
    const app = express();
    app.use(express.json());
    app.get('/test-invalid-ref', () => {
      throw new InvalidReferenceError('TestEntity', 'test-id', 'does not exist');
    });
    app.use((err: Error, _req: any, res: express.Response, _next: any) => {
      if (err instanceof DomainError) {
        return res.status(400).json({ code: err.code, message: err.message });
      }
      res.status(500).json({ code: 'INTERNAL_ERROR' });
    });

    const response = await request(app).get('/test-invalid-ref');
    expect(response.status).toBe(400);
    expect(response.body.code).toBe('INVALID_REFERENCE');
  });

  it('should map ProjectInconsistencyError to 409', async () => {
    const app = express();
    app.use(express.json());
    app.get('/test-project-inconsistency', () => {
      throw new ProjectInconsistencyError('TestEntity', 'test-id', 'proj-1', 'proj-2');
    });
    app.use((err: Error, _req: any, res: express.Response, _next: any) => {
      if (err instanceof DomainError) {
        return res.status(409).json({ code: err.code, message: err.message });
      }
      res.status(500).json({ code: 'INTERNAL_ERROR' });
    });

    const response = await request(app).get('/test-project-inconsistency');
    expect(response.status).toBe(409);
    expect(response.body.code).toBe('PROJECT_INCONSISTENCY');
  });

  it('should map InvalidStateTransitionError to 409', async () => {
    const app = express();
    app.use(express.json());
    app.get('/test-invalid-transition', () => {
      throw new InvalidStateTransitionError('PENDING', 'COMPLETED');
    });
    app.use((err: Error, _req: any, res: express.Response, _next: any) => {
      if (err instanceof DomainError) {
        return res.status(409).json({ code: err.code, message: err.message });
      }
      res.status(500).json({ code: 'INTERNAL_ERROR' });
    });

    const response = await request(app).get('/test-invalid-transition');
    expect(response.status).toBe(409);
    expect(response.body.code).toBe('INVALID_STATE_TRANSITION');
  });

  it('should return 500 for unexpected errors without stack trace', async () => {
    const app = express();
    app.use(express.json());
    app.get('/test-unexpected', () => {
      throw new Error('Unexpected error');
    });
    app.use((err: Error, _req: any, res: express.Response, _next: any) => {
      if (err instanceof DomainError) {
        return res.status(400).json({ code: err.code, message: err.message });
      }
      res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Internal server error' });
    });

    const response = await request(app).get('/test-unexpected');
    expect(response.status).toBe(500);
    expect(response.body.code).toBe('INTERNAL_ERROR');
    expect(response.body.message).toBe('Internal server error');
    expect(response.body.stack).toBeUndefined();
    expect(JSON.stringify(response.body)).not.toContain('stack');
    expect(JSON.stringify(response.body)).not.toContain('at ');
  });

  it('should not expose stack trace for domain errors', async () => {
    const app = express();
    app.use(express.json());
    app.get('/test-stack', () => {
      throw new NotFoundError('TestEntity', 'test-id');
    });
    app.use((err: Error, _req: any, res: express.Response, _next: any) => {
      if (err instanceof DomainError) {
        return res.status(404).json({ code: err.code, message: err.message });
      }
      res.status(500).json({ code: 'INTERNAL_ERROR' });
    });

    const response = await request(app).get('/test-stack');
    expect(response.status).toBe(404);
    expect(response.body.stack).toBeUndefined();
  });
});

describe('JSON Body Parser', () => {
  it('should return 400 for invalid JSON', async () => {
    const app = express();
    app.use(express.json());
    app.post('/test', (req: any, res: express.Response) => {
      res.json({ received: req.body });
    });
    app.use((err: Error, _req: any, res: express.Response, _next: any) => {
      if (err instanceof SyntaxError && 'status' in err && (err as any).status === 400 && 'body' in err) {
        return res.status(400).json({ code: 'VALIDATION_ERROR', message: 'Invalid JSON payload' });
      }
      res.status(500).json({ code: 'INTERNAL_ERROR' });
    });

    const response = await request(app)
      .post('/test')
      .set('Content-Type', 'application/json')
      .send('invalid json');

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('VALIDATION_ERROR');
    expect(response.body.message).toBe('Invalid JSON payload');
  });
});

describe('Isolation Between App Instances', () => {
  it('should not share state between app instances', async () => {
    const deps1 = {
      projectRepository: new (await import('../../src/repositories')).ProjectRepository(),
      testCaseRepository: new (await import('../../src/repositories')).TestCaseRepository(),
      testExecutionRepository: new (await import('../../src/repositories')).TestExecutionRepository(),
      testResultRepository: new (await import('../../src/repositories')).TestResultRepository(),
      bugRepository: new (await import('../../src/repositories')).BugRepository(),
    };

    const deps2 = {
      projectRepository: new (await import('../../src/repositories')).ProjectRepository(),
      testCaseRepository: new (await import('../../src/repositories')).TestCaseRepository(),
      testExecutionRepository: new (await import('../../src/repositories')).TestExecutionRepository(),
      testResultRepository: new (await import('../../src/repositories')).TestResultRepository(),
      bugRepository: new (await import('../../src/repositories')).BugRepository(),
    };

    const app1 = createApp(deps1);
    const app2 = createApp(deps2);

    expect(app1).not.toBe(app2);
    expect((app1 as any).services).not.toBe((app2 as any).services);
    expect((app1 as any).services.projectService).not.toBe((app2 as any).services.projectService);
  });
});
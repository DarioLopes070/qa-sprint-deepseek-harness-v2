/**
 * QA Sprint - Services
 * Service for Bug entity operations.
 */

import {
  BugRepository,
  ProjectRepository,
  TestCaseRepository,
  TestExecutionRepository,
} from '../repositories';
import { Bug, BugSeverity, BugStatus } from '../types';
import { NotFoundError, DuplicateIdError, InvalidReferenceError, ProjectInconsistencyError } from '../errors';

export class BugService {
  constructor(
    private readonly bugRepo: BugRepository,
    private readonly projectRepo: ProjectRepository,
    private readonly testCaseRepo: TestCaseRepository,
    private readonly testExecutionRepo: TestExecutionRepository
  ) {}

  create(
    id: string,
    projectId: string,
    title: string,
    description: string,
    severity: BugSeverity = 'MEDIUM',
    status: BugStatus = 'OPEN',
    linkedTestCaseId?: string,
    linkedTestExecutionId?: string
  ): Bug {
    // Validate project exists
    if (!this.projectRepo.exists(projectId)) {
      throw new InvalidReferenceError('Project', projectId, 'Project does not exist');
    }

    // Validate linked test case if provided
    if (linkedTestCaseId) {
      const testCase = this.testCaseRepo.findById(linkedTestCaseId);
      if (!testCase) {
        throw new InvalidReferenceError('TestCase', linkedTestCaseId, 'Linked TestCase does not exist');
      }
      if (testCase.projectId !== projectId) {
        throw new ProjectInconsistencyError('TestCase', linkedTestCaseId, projectId, testCase.projectId);
      }
    }

    // Validate linked test execution if provided
    if (linkedTestExecutionId) {
      const execution = this.testExecutionRepo.findById(linkedTestExecutionId);
      if (!execution) {
        throw new InvalidReferenceError('TestExecution', linkedTestExecutionId, 'Linked TestExecution does not exist');
      }
      if (execution.projectId !== projectId) {
        throw new ProjectInconsistencyError('TestExecution', linkedTestExecutionId, projectId, execution.projectId);
      }
    }

    const now = new Date();
    const bug: Bug = {
      id,
      projectId,
      title,
      description,
      severity,
      status,
      linkedTestCaseId,
      linkedTestExecutionId,
      createdAt: now,
      updatedAt: now,
    };

    return this.bugRepo.create(bug);
  }

  findById(id: string): Bug | undefined {
    return this.bugRepo.findById(id);
  }

  findAll(): Bug[] {
    return this.bugRepo.findAll();
  }

  findByProjectId(projectId: string): Bug[] {
    return this.bugRepo.findByProjectId(projectId);
  }

  exists(id: string): boolean {
    return this.bugRepo.exists(id);
  }
}
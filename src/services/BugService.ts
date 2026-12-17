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
import { NotFoundError, InvalidReferenceError, ProjectInconsistencyError, InvalidStateTransitionError } from '../errors';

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

  update(
    id: string,
    projectId: string,
    data: {
      title?: string;
      description?: string;
      severity?: BugSeverity;
      linkedTestCaseId?: string | null;
      linkedTestExecutionId?: string | null;
    }
  ): Bug {
    const bug = this.bugRepo.findById(id);
    if (!bug) {
      throw new NotFoundError('Bug', id);
    }
    if (bug.projectId !== projectId) {
      throw new NotFoundError('Bug', id);
    }

    // Validate at least one mutable field is provided
    const hasMutableField =
      data.title !== undefined ||
      data.description !== undefined ||
      data.severity !== undefined ||
      data.linkedTestCaseId !== undefined ||
      data.linkedTestExecutionId !== undefined;

    if (!hasMutableField) {
      throw new InvalidReferenceError('Bug', id, 'At least one mutable field must be provided');
    }

    // Validate title if provided
    if (data.title !== undefined) {
      if (typeof data.title !== 'string' || data.title.trim() === '') {
        throw new InvalidReferenceError('Bug', id, 'Field "title" must be a non-empty string');
      }
    }

    // Validate description if provided
    if (data.description !== undefined) {
      if (typeof data.description !== 'string' || data.description.trim() === '') {
        throw new InvalidReferenceError('Bug', id, 'Field "description" must be a non-empty string');
      }
    }

    // Validate severity if provided
    if (data.severity !== undefined) {
      const validSeverities = ['LOW', 'MEDIUM', 'HIGH'];
      if (!validSeverities.includes(data.severity)) {
        throw new InvalidReferenceError('Bug', id, `Field "severity" must be one of: ${validSeverities.join(', ')}`);
      }
    }

    // Validate linkedTestCaseId if provided
    if (data.linkedTestCaseId !== undefined) {
      if (data.linkedTestCaseId !== null) {
        if (typeof data.linkedTestCaseId !== 'string' || data.linkedTestCaseId.trim() === '') {
          throw new InvalidReferenceError('Bug', id, 'Field "linkedTestCaseId" must be a non-empty string or null');
        }
        const testCase = this.testCaseRepo.findById(data.linkedTestCaseId);
        if (!testCase) {
          throw new InvalidReferenceError('TestCase', data.linkedTestCaseId, 'Linked TestCase does not exist');
        }
        if (testCase.projectId !== projectId) {
          throw new ProjectInconsistencyError('TestCase', data.linkedTestCaseId, projectId, testCase.projectId);
        }
      }
    }

    // Validate linkedTestExecutionId if provided
    if (data.linkedTestExecutionId !== undefined) {
      if (data.linkedTestExecutionId !== null) {
        if (typeof data.linkedTestExecutionId !== 'string' || data.linkedTestExecutionId.trim() === '') {
          throw new InvalidReferenceError('Bug', id, 'Field "linkedTestExecutionId" must be a non-empty string or null');
        }
        const execution = this.testExecutionRepo.findById(data.linkedTestExecutionId);
        if (!execution) {
          throw new InvalidReferenceError('TestExecution', data.linkedTestExecutionId, 'Linked TestExecution does not exist');
        }
        if (execution.projectId !== projectId) {
          throw new ProjectInconsistencyError('TestExecution', data.linkedTestExecutionId, projectId, execution.projectId);
        }
      }
    }

    const now = new Date();
    const updatedBug: Bug = {
      ...bug,
      title: data.title?.trim() ?? bug.title,
      description: data.description?.trim() ?? bug.description,
      severity: data.severity ?? bug.severity,
      linkedTestCaseId: data.linkedTestCaseId !== undefined ? (data.linkedTestCaseId?.trim() ?? undefined) : bug.linkedTestCaseId,
      linkedTestExecutionId: data.linkedTestExecutionId !== undefined ? (data.linkedTestExecutionId?.trim() ?? undefined) : bug.linkedTestExecutionId,
      updatedAt: now,
    };

    return this.bugRepo.update(id, updatedBug);
  }

  updateStatus(id: string, projectId: string, status: BugStatus): Bug {
    const bug = this.bugRepo.findById(id);
    if (!bug) {
      throw new NotFoundError('Bug', id);
    }
    if (bug.projectId !== projectId) {
      throw new NotFoundError('Bug', id);
    }

    // Validate status
    const validStatuses = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
    if (!validStatuses.includes(status)) {
      throw new InvalidReferenceError('Bug', id, `Field "status" must be one of: ${validStatuses.join(', ')}`);
    }

    // Check for valid transitions
    const currentStatus = bug.status;
    const allowedTransitions: Record<BugStatus, BugStatus[]> = {
      OPEN: ['IN_PROGRESS'],
      IN_PROGRESS: ['OPEN', 'RESOLVED'],
      RESOLVED: ['IN_PROGRESS', 'CLOSED'],
      CLOSED: [], // CLOSED is terminal
    };

    if (!allowedTransitions[currentStatus].includes(status)) {
      if (currentStatus === status) {
        throw new InvalidStateTransitionError(currentStatus, status);
      }
      throw new InvalidStateTransitionError(currentStatus, status);
    }

    const now = new Date();
    const updatedBug: Bug = {
      ...bug,
      status,
      updatedAt: now,
    };

    return this.bugRepo.update(id, updatedBug);
  }
}

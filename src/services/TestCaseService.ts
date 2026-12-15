/**
 * QA Sprint - Services
 * Service for TestCase entity operations.
 */

import { TestCaseRepository, ProjectRepository } from '../repositories';
import { TestCase, TestCaseStatus, TestCasePriority, TestStep } from '../types';
import { NotFoundError, DuplicateIdError, InvalidReferenceError, InvalidStateTransitionError } from '../errors';

export class TestCaseService {
  constructor(
    private readonly testCaseRepo: TestCaseRepository,
    private readonly projectRepo: ProjectRepository
  ) {}

  findById(id: string): TestCase | undefined {
    return this.testCaseRepo.findById(id);
  }

  findAll(): TestCase[] {
    return this.testCaseRepo.findAll();
  }

  findByProjectId(projectId: string): TestCase[] {
    return this.testCaseRepo.findByProjectId(projectId);
  }

  exists(id: string): boolean {
    return this.testCaseRepo.exists(id);
  }

  create(
    id: string,
    title: string,
    projectId: string,
    steps: TestStep[],
    expectedResult: string,
    priority: TestCasePriority = 'MEDIUM',
    description?: string,
    status: TestCaseStatus = 'ACTIVE',
    version: number = 1
  ): TestCase {
    if (!this.projectRepo.exists(projectId)) {
      throw new InvalidReferenceError('Project', projectId, 'Project does not exist');
    }

    const now = new Date();
    const testCase: TestCase = {
      id,
      title,
      description,
      projectId,
      steps,
      expectedResult,
      priority,
      status,
      version,
      createdAt: now,
      updatedAt: now,
    };

    return this.testCaseRepo.create(testCase);
  }

  update(id: string, data: Partial<TestCase>): TestCase {
    const existing = this.testCaseRepo.findById(id);
    if (!existing) {
      throw new NotFoundError('TestCase', id);
    }

    // Validate body is not empty
    if (!data || Object.keys(data).length === 0) {
      throw new Error('Request body cannot be empty');
    }

    // Validate immutable fields first
    if (data.id !== undefined && data.id !== id) {
      throw new Error('Field "id" is immutable');
    }
    if (data.projectId !== undefined && data.projectId !== existing.projectId) {
      throw new Error('Field "projectId" is immutable');
    }
    if (data.createdAt !== undefined) {
      throw new Error('Field "createdAt" is immutable');
    }
    if (data.updatedAt !== undefined) {
      throw new Error('Field "updatedAt" is immutable');
    }

    // Validate known fields
    const allowedFields = ['title', 'description', 'steps', 'expectedResult', 'priority', 'status', 'version'];
    const unknownFields = Object.keys(data).filter(key => !['title', 'description', 'steps', 'expectedResult', 'priority', 'status', 'version'].includes(key));
    if (unknownFields.length > 0) {
      throw new Error(`Unknown fields: ${unknownFields.join(', ')}`);
    }

    if (data.version !== undefined) {
      if (typeof data.version !== 'number' || !Number.isInteger(data.version) || data.version < 1) {
        throw new Error('Field "version" must be a positive integer');
      }
    }

    if (data.version !== undefined) {
      if (typeof data.version !== 'number' || !Number.isInteger(data.version) || data.version < 1) {
        throw new Error('Field "version" must be a positive integer');
      }
    }

    const isSemanticChange =
      data.title !== undefined && data.title !== existing.title ||
      data.description !== undefined && data.description !== existing.description ||
      data.steps !== undefined && data.steps !== existing.steps ||
      data.expectedResult !== undefined && data.expectedResult !== existing.expectedResult ||
      data.priority !== undefined && data.priority !== existing.priority;

    const isStatusOnlyChange =
      data.status !== undefined && data.status !== existing.status &&
      !isSemanticChange;

    if (data.status !== undefined) {
      const validStatuses: TestCaseStatus[] = ['ACTIVE', 'DEPRECATED'];
      if (!validStatuses.includes(data.status)) {
        throw new Error('Field "status" must be one of: ACTIVE, DEPRECATED');
      }
    }

    const now = new Date();
    const updatedTestCase: TestCase = {
      ...existing,
      ...data,
      id: existing.id,
      projectId: existing.projectId,
      createdAt: existing.createdAt,
      updatedAt: new Date(),
      version: isStatusOnlyChange ? existing.version : existing.version + 1,
      status: data.status ?? existing.status,
    };

    if (data.version !== undefined && data.version !== updatedTestCase.version) {
      throw new Error('Field "version" does not match expected version');
    }

    return this.testCaseRepo.update(id, updatedTestCase);
  }

  updateStatus(id: string, status: TestCaseStatus): TestCase {
    const existing = this.testCaseRepo.findById(id);
    if (!existing) {
      throw new NotFoundError('TestCase', id);
    }

    const validStatuses: TestCaseStatus[] = ['ACTIVE', 'DEPRECATED'];
    if (!validStatuses.includes(status)) {
      throw new Error('Field "status" must be one of: ACTIVE, DEPRECATED');
    }

    if (existing.status === 'DEPRECATED' && status === 'ACTIVE') {
      throw new InvalidStateTransitionError(existing.status, 'ACTIVE');
    }

    if (existing.status === status) {
      return existing;
    }

    const now = new Date();
    const updatedTestCase: TestCase = {
      ...existing,
      status,
      updatedAt: new Date(),
      version: existing.version,
    };

    return this.testCaseRepo.update(id, updatedTestCase);
  }
}
/**
 * QA Sprint - Services
 * Service for TestCase entity operations.
 */

import { TestCaseRepository, ProjectRepository } from '../repositories';
import { TestCase, TestCaseStatus, TestCasePriority, TestStep } from '../types';
import { NotFoundError, DuplicateIdError, InvalidReferenceError } from '../errors';

export class TestCaseService {
  constructor(
    private readonly testCaseRepo: TestCaseRepository,
    private readonly projectRepo: ProjectRepository
  ) {}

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
    // Validate project exists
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
}
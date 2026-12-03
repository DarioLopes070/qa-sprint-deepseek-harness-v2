/**
 * QA Sprint - Services
 * Service for Project entity operations.
 */

import { ProjectRepository } from '../repositories';
import { Project, ProjectStatus } from '../types';
import { NotFoundError, DuplicateIdError } from '../errors';

export class ProjectService {
  constructor(private readonly projectRepo: ProjectRepository) {}

  create(id: string, name: string, description?: string, status: ProjectStatus = 'ACTIVE'): Project {
    const now = new Date();
    const project: Project = {
      id,
      name,
      description,
      status,
      createdAt: now,
      updatedAt: now,
    };
    return this.projectRepo.create(project);
  }

  findById(id: string): Project | undefined {
    return this.projectRepo.findById(id);
  }

  findAll(): Project[] {
    return this.projectRepo.findAll();
  }

  exists(id: string): boolean {
    return this.projectRepo.exists(id);
  }

  updateStatus(id: string, status: ProjectStatus): Project {
    const project = this.projectRepo.findById(id);
    if (!project) {
      throw new NotFoundError('Project', id);
    }
    const updated: Project = {
      ...project,
      status,
      updatedAt: new Date(),
    };
    // Since we can't modify the stored entity directly (immutability),
    // we need to delete and recreate, but for now we just return the updated version.
    // In a real implementation with update support, we'd have an update method.
    return updated;
  }
}
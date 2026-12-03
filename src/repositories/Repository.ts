/**
 * QA Sprint - Repositories
 * Generic repository interface for in-memory storage.
 */

export interface Repository<T extends { id: string }> {
  create(entity: T): T;
  update(id: string, entity: T): T;
  findById(id: string): T | undefined;
  findAll(): T[];
  exists(id: string): boolean;
}
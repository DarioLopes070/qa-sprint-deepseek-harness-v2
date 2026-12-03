/**
 * QA Sprint - Repositories
 * Base in-memory repository implementation using Map.
 */

import { Repository } from './Repository';
import { DuplicateIdError } from '../errors';

export abstract class InMemoryRepository<T extends { id: string }> implements Repository<T> {
  protected readonly store: Map<string, T> = new Map();

  create(entity: T): T {
    if (this.store.has(entity.id)) {
      throw new DuplicateIdError(this.entityType, entity.id);
    }
    this.store.set(entity.id, entity);
    return entity;
  }

  findById(id: string): T | undefined {
    return this.store.get(id);
  }

  findAll(): T[] {
    return Array.from(this.store.values());
  }

  exists(id: string): boolean {
    return this.store.has(id);
  }

  protected abstract get entityType(): string;
}
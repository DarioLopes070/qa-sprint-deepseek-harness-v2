/**
 * QA Sprint - Repositories
 * Base in-memory repository implementation using Map.
 */

import { Repository } from './Repository';
import { DuplicateIdError } from '../errors';
import { NotFoundError } from '../errors';

export abstract class InMemoryRepository<T extends { id: string }> implements Repository<T> {
  protected readonly store: Map<string, T> = new Map();

  create(entity: T): T {
    if (this.store.has(entity.id)) {
      throw new DuplicateIdError(this.entityType, entity.id);
    }
    this.store.set(entity.id, entity);
    return entity;
  }

  update(id: string, entity: T): T {
    if (!this.store.has(id)) {
      throw new NotFoundError(this.entityType, id);
    }
    if (entity.id !== id) {
      throw new Error(`Entity ID mismatch: expected '${id}', got '${entity.id}'`);
    }
    this.store.set(id, entity);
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
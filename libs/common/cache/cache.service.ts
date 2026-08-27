import { Injectable, Inject } from '@nestjs/common';
import { Redis } from 'ioredis';

@Injectable()
export class CacheService {
  constructor(@Inject('REDIS_CONNECTION') private readonly redis: Redis) {}

  async get<T>(key: string): Promise<T | null> {
    const data = await this.redis.get(key);
    return data ? (JSON.parse(data) as T) : null;
  }

  async set(key: string, value: any, ttlSeconds?: number): Promise<void> {
    const stringValue = JSON.stringify(value);
    if (ttlSeconds) {
      await this.redis.set(key, stringValue, 'EX', ttlSeconds);
    } else {
      await this.redis.set(key, stringValue);
    }
  }

  /**
   * ✅ Atomic SET NX with TTL (for cooldowns / locks)
   */
  async setIfNotExists(key: string, value: any, ttlSeconds: number): Promise<boolean> {
    const stringValue = JSON.stringify(value);

    const result = await this.redis.set(key, stringValue, 'EX', ttlSeconds, 'NX');

    return result === 'OK';
  }

  async del(key: string): Promise<void> {
    await this.redis.del(key);
  }

  // ===============================
  // 🔥 ADD THESE METHODS
  // ===============================

  /** Add value to Redis SET */
  async addToSet(key: string, value: string): Promise<void> {
    await this.redis.sadd(key, value);
  }

  /** Remove value from Redis SET */
  async removeFromSet(key: string, value: string): Promise<void> {
    await this.redis.srem(key, value);
  }

  /** Get all members of Redis SET */
  async getSetMembers(key: string): Promise<string[]> {
    return this.redis.smembers(key);
  }

  /** Check if SET contains value */
  async isSetMember(key: string, value: string): Promise<boolean> {
    const result = await this.redis.sismember(key, value);
    return result === 1;
  }

  /** ✅ Check if key exists */
  async exists(key: string): Promise<boolean> {
    const result = await this.redis.exists(key);
    return result === 1;
  }
}

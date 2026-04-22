import { Injectable, Logger } from '@nestjs/common';
import Redis from 'ioredis';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class CacheLockService {
  private readonly redis: Redis;
  private readonly logger = new Logger(CacheLockService.name);
  private readonly LOCK_TTL = 5000;   // lock expires after 5 seconds
  private readonly RETRY_DELAY = 100; // retry every 100ms
  private readonly MAX_RETRIES = 20;  // wait max 2 seconds total

  constructor(private configService: ConfigService) {
    this.redis = new Redis({
      host: this.configService.get('redis.host'),
      port: this.configService.get('redis.port'),
    });
  }

  // Acquire a lock — returns true if acquired, false if not
  async acquireLock(key: string): Promise<boolean> {
    const lockKey = `lock:${key}`;
    // SET NX = only set if key doesn't exist (atomic operation)
    const result = await this.redis.set(
      lockKey, '1', 'PX', this.LOCK_TTL, 'NX'
    );
    return result === 'OK';
  }

  async releaseLock(key: string): Promise<void> {
    await this.redis.del(`lock:${key}`);
  }

  // Wait until lock is released, then return
  async waitForLock(key: string): Promise<void> {
    const lockKey = `lock:${key}`;
    for (let i = 0; i < this.MAX_RETRIES; i++) {
      const exists = await this.redis.exists(lockKey);
      if (!exists) return;
      await new Promise(resolve => setTimeout(resolve, this.RETRY_DELAY));
    }
  }
}
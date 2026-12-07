/**
 * Redis 服务 - 缓存和消息队列
 */

import Redis from 'ioredis';

export class RedisService {
  private client: Redis | null = null;
  private subscriber: Redis | null = null;
  private publisher: Redis | null = null;

  async connect() {
    const url = process.env.REDIS_URL || 'redis://localhost:6379';

    this.client = new Redis(url);
    this.subscriber = new Redis(url);
    this.publisher = new Redis(url);

    await this.client.ping();
    console.log('Redis connected successfully');
  }

  // 基础操作
  async get(key: string): Promise<string | null> {
    if (!this.client) throw new Error('Redis not connected');
    return this.client.get(key);
  }

  async set(key: string, value: string, ttl?: number): Promise<void> {
    if (!this.client) throw new Error('Redis not connected');
    if (ttl) {
      await this.client.setex(key, ttl, value);
    } else {
      await this.client.set(key, value);
    }
  }

  async del(key: string): Promise<void> {
    if (!this.client) throw new Error('Redis not connected');
    await this.client.del(key);
  }

  // Hash 操作
  async hset(key: string, field: string, value: string): Promise<void> {
    if (!this.client) throw new Error('Redis not connected');
    await this.client.hset(key, field, value);
  }

  async hget(key: string, field: string): Promise<string | null> {
    if (!this.client) throw new Error('Redis not connected');
    return this.client.hget(key, field);
  }

  async hgetall(key: string): Promise<Record<string, string>> {
    if (!this.client) throw new Error('Redis not connected');
    return this.client.hgetall(key);
  }

  // Pub/Sub
  async publish(channel: string, message: string): Promise<void> {
    if (!this.publisher) throw new Error('Redis not connected');
    await this.publisher.publish(channel, message);
  }

  async subscribe(channel: string, callback: (message: string) => void): Promise<void> {
    if (!this.subscriber) throw new Error('Redis not connected');
    await this.subscriber.subscribe(channel);
    this.subscriber.on('message', (ch, msg) => {
      if (ch === channel) {
        callback(msg);
      }
    });
  }

  // 会话缓存
  async cacheSession(sessionId: string, data: any): Promise<void> {
    await this.set(`session:${sessionId}`, JSON.stringify(data), 3600); // 1 hour TTL
  }

  async getSession(sessionId: string): Promise<any | null> {
    const data = await this.get(`session:${sessionId}`);
    return data ? JSON.parse(data) : null;
  }

  async close() {
    if (this.client) await this.client.quit();
    if (this.subscriber) await this.subscriber.quit();
    if (this.publisher) await this.publisher.quit();
  }
}
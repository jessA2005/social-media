import { createClient } from "redis";
import { ICacheProvider } from "./cache.interface";
import { REDIS_URL } from "../../config/dev.config";

export interface RedisConfig {
  url: string;
}

export class RedisCacheProvider implements ICacheProvider {
  private client: ReturnType<typeof createClient>;

  constructor(config: RedisConfig) {
    this.client = createClient({
      url: config.url,
    });
    
    // Establish connection and handle errors
    this.client.connect()
      .then(() => console.log("Redis connected successfully"))
      .catch((err) => console.log("Failed to connect Redis DB:", err));
  }

  async set(key: string, value: string | number, expireInSeconds?: number): Promise<void> {
    if (expireInSeconds) {
      await this.client.set(key, value.toString(), { EX: expireInSeconds });
    } else {
      await this.client.set(key, value.toString());
    }
  }

  async get(key: string): Promise<string | null> {
    return await this.client.get(key);
  }

  async delete(key: string): Promise<void> {
    await this.client.del(key);
  }

  async addToSet(key: string, value: string): Promise<void> {
    await this.client.sAdd(key, value);
  }

  async removeFromSet(key: string, value: string): Promise<void> {
    await this.client.sRem(key, value);
  }

  async getSetMembers(key: string): Promise<string[]> {
    return await this.client.sMembers(key);
  }
}

// Export a pre-initialized instance
export const redisCacheProvider = new RedisCacheProvider({
  url: REDIS_URL as string
});

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.redisCacheProvider = exports.RedisCacheProvider = void 0;
const redis_1 = require("redis");
const dev_config_1 = require("../../config/dev.config");
class RedisCacheProvider {
    client;
    constructor(config) {
        this.client = (0, redis_1.createClient)({
            url: config.url,
        });
        // Establish connection and handle errors
        this.client.connect()
            .then(() => console.log("Redis connected successfully"))
            .catch((err) => console.log("Failed to connect Redis DB:", err));
    }
    async set(key, value, expireInSeconds) {
        if (expireInSeconds) {
            await this.client.set(key, value.toString(), { EX: expireInSeconds });
        }
        else {
            await this.client.set(key, value.toString());
        }
    }
    async get(key) {
        return await this.client.get(key);
    }
    async delete(key) {
        await this.client.del(key);
    }
    async addToSet(key, value) {
        await this.client.sAdd(key, value);
    }
    async removeFromSet(key, value) {
        await this.client.sRem(key, value);
    }
    async getSetMembers(key) {
        return await this.client.sMembers(key);
    }
}
exports.RedisCacheProvider = RedisCacheProvider;
// Export a pre-initialized instance
exports.redisCacheProvider = new RedisCacheProvider({
    url: dev_config_1.REDIS_URL
});

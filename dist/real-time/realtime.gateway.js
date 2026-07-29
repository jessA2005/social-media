"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RealtimeGateway = void 0;
const socket_io_1 = require("socket.io");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
// import { redisCacheProvider } from "../common/cache";
class RealtimeGateway {
    io;
    constructor(httpServer) {
        this.io = new socket_io_1.Server(httpServer, {
            cors: {
                origin: "*",
            },
        });
        // Authentication Middleware
        this.io.use((socket, next) => {
            try {
                const token = socket.handshake.auth?.token || socket.handshake.headers?.token;
                if (!token) {
                    return next(new Error("Authentication error: No token provided"));
                }
                const payload = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || "default_secret");
                socket.data.user = payload;
                next();
            }
            catch (err) {
                next(new Error("Authentication error: Invalid token"));
            }
        });
        this.registerEvents();
    }
    registerEvents() {
        this.io.on("connection", async (socket) => {
            const userId = socket.data.user?.sub;
            const cacheKey = `user:sockets:${userId}`;
            console.log(`Socket connected: ${socket.id} for User: ${userId}`);
            // TODO: Re-enable Cache logic once Redis connection is fixed
            // await redisCacheProvider.addToSet(cacheKey, socket.id);
            socket.on("disconnect", async () => {
                console.log(`Socket disconnected: ${socket.id} for User: ${userId}`);
                // TODO: Re-enable Cache logic once Redis connection is fixed
                // await redisCacheProvider.removeFromSet(cacheKey, socket.id);
            });
        });
    }
    get getIO() {
        return this.io;
    }
}
exports.RealtimeGateway = RealtimeGateway;

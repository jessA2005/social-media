"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSocketServer = exports.setupSocket = void 0;
const socket_io_1 = require("socket.io");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const cache_1 = require("../../common/cache");
let io;
const setupSocket = (httpServer) => {
    io = new socket_io_1.Server(httpServer, {
        cors: {
            origin: "*",
        },
    });
    // Authentication Middleware
    io.use((socket, next) => {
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
    io.on("connection", async (socket) => {
        const userId = socket.data.user.sub;
        const cacheKey = `user:sockets:${userId}`;
        console.log(`Socket connected: ${socket.id} for User: ${userId}`);
        // Assign socket ID to User in cache (AddToSet prevents duplicates)
        await cache_1.redisCacheProvider.addToSet(cacheKey, socket.id);
        socket.on("disconnect", async () => {
            console.log(`Socket disconnected: ${socket.id} for User: ${userId}`);
            // Remove socket ID from User in cache
            await cache_1.redisCacheProvider.removeFromSet(cacheKey, socket.id);
        });
    });
    return io;
};
exports.setupSocket = setupSocket;
const getSocketServer = () => {
    if (!io) {
        throw new Error("Socket.io not initialized!");
    }
    return io;
};
exports.getSocketServer = getSocketServer;

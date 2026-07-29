"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.bootstrap = void 0;
const express_1 = __importDefault(require("express"));
const http_1 = require("http");
const modules_1 = require("./modules");
const realtime_gateway_1 = require("./real-time/realtime.gateway");
const common_1 = require("./common");
const connection_1 = require("./DB/connection");
const promises_1 = require("stream/promises");
const path_1 = __importDefault(require("path"));
const cors_1 = __importDefault(require("cors"));
const express_2 = require("graphql-http/lib/use/express");
const schema_1 = require("./modules/graphql/schema");
const bootstrap = () => {
    const app = (0, express_1.default)();
    const port = process.env.PORT || 3000;
    app.use((0, cors_1.default)());
    app.use(express_1.default.json());
    // Set up local storage static serve route
    // For production, S3 handles files, but we keep this for local-storage uploads
    app.use("/uploads", express_1.default.static(path_1.default.join(process.cwd(), "uploads")));
    (0, connection_1.connectDB)();
    app.use("/auth", modules_1.authRouter);
    app.use("/comment", modules_1.commentRouter);
    app.use("/post", modules_1.postRouter);
    app.use("/request", modules_1.requestRouter);
    app.use("/user", modules_1.userRouter);
    app.use("/notification", modules_1.notificationRouter);
    // GraphQL Endpoint
    app.all("/graphql", (0, express_2.createHandler)({
        schema: schema_1.schema,
        context: (req) => ({ headers: req.headers }),
        formatError: (error) => {
            return {
                message: error.message || "An unexpected error occurred",
                success: false,
                statusCode: error.extensions?.code === "UNAUTHENTICATED" ? 401 : 400,
                locations: error.locations,
                path: error.path,
            };
        }
    }));
    // Temporary endpoint for testing Firebase Push Notifications from the frontend
    app.post("/test-notification", async (req, res, next) => {
        try {
            const { token, title, body } = req.body;
            if (!token || !title || !body) {
                throw new common_1.BadRequestException("Missing required fields: token, title, body");
            }
            await common_1.firebaseNotificationProvider.send(token, { title, body });
            return res.status(200).json({ message: "Notification sent successfully!" });
        }
        catch (err) {
            next(err);
        }
    });
    app.get("/uploads/*key", async (req, res, next) => {
        try {
            // In Express 5, req.params.key could be an array of matched wildcard segments
            // We reconstruct the full key as a string
            const keyParam = req.params.key;
            if (!keyParam) {
                throw new common_1.BadRequestException("Missing file path");
            }
            const key = Array.isArray(keyParam) ? keyParam.join('/') : keyParam;
            // Get the readable stream from the S3 provider
            const { stream, contentType } = await common_1.localCloudProvider.get(key);
            if (contentType) {
                res.setHeader('Content-Type', contentType);
            }
            // Use pipeline to correctly handle backpressure between the S3 read stream and the Response write stream
            await (0, promises_1.pipeline)(stream, res);
        }
        catch (err) {
            next(err);
        }
    });
    app.use((error, req, res, next) => {
        const statusCode = typeof error.cause === "number" ? error.cause : (typeof error.status === "number" ? error.status : 500);
        return res.status(statusCode).json({
            message: error.message,
            stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
            details: error instanceof common_1.BadRequestException ? error.details : undefined,
        });
    });
    const httpServer = (0, http_1.createServer)(app);
    // Initialize Realtime Gateway
    const realtimeGateway = new realtime_gateway_1.RealtimeGateway(httpServer);
    const io = realtimeGateway.getIO; // Retrieve IO instance via getter
    httpServer.listen(port, () => {
        console.log("app is running on port ", port);
    });
};
exports.bootstrap = bootstrap;

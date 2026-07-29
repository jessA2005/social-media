import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import type { NextFunction, Request, Response, Express } from "express";
import {
  authRouter,
  commentRouter,
  postRouter,
  requestRouter,
  userRouter,
  notificationRouter,
} from "./modules";
import { RealtimeGateway } from "./real-time/realtime.gateway";
import { BadRequestException, localCloudProvider, firebaseNotificationProvider } from "./common";
import { connectDB } from "./DB/connection";
import { pipeline } from "stream/promises";
import path from "path";
import fs from "fs";
import cors from "cors";
import { createHandler } from "graphql-http/lib/use/express";
import { schema } from "./modules/graphql/schema";

export const bootstrap = () => {
  const app = express();
  const port = process.env.PORT || 3000;
  
  app.use(cors());
  app.use(express.json());

  // Set up local storage static serve route
  // For production, S3 handles files, but we keep this for local-storage uploads
  app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

  connectDB();

  app.use("/auth", authRouter);
  app.use("/comment", commentRouter);
  app.use("/post", postRouter);
  app.use("/request", requestRouter);
  app.use("/user", userRouter);
  app.use("/notification", notificationRouter);

  // GraphQL Endpoint
  app.all("/graphql", createHandler({ 
    schema,
    context: (req: any) => ({ headers: req.headers }),
    formatError: (error: any) => {
      return {
        message: error.message || "An unexpected error occurred",
        success: false,
        statusCode: error.extensions?.code === "UNAUTHENTICATED" ? 401 : 400,
        locations: error.locations,
        path: error.path,
      } as any;
    }
  }));

  // Temporary endpoint for testing Firebase Push Notifications from the frontend
  app.post("/test-notification", async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { token, title, body } = req.body;
      if (!token || !title || !body) {
        throw new BadRequestException("Missing required fields: token, title, body");
      }
      await firebaseNotificationProvider.send(token, { title, body });
      return res.status(200).json({ message: "Notification sent successfully!" });
    } catch (err) {
      next(err);
    }
  });

  app.get("/uploads/*key", async (req: Request, res: Response, next: NextFunction) => {
    try {
      // In Express 5, req.params.key could be an array of matched wildcard segments
      // We reconstruct the full key as a string
      const keyParam = req.params.key;
      if (!keyParam) {
        throw new BadRequestException("Missing file path");
      }
      
      const key = Array.isArray(keyParam) ? (keyParam as unknown as string[]).join('/') : keyParam;
      
      // Get the readable stream from the S3 provider
      const { stream, contentType } = await localCloudProvider.get(key);
      
      if (contentType) {
        res.setHeader('Content-Type', contentType);
      }
      
      // Use pipeline to correctly handle backpressure between the S3 read stream and the Response write stream
      await pipeline(stream, res);
    } catch (err) {
      next(err);
    }
  });

  app.use((error: any, req: Request, res: Response, next: NextFunction) => {
    const statusCode = typeof error.cause === "number" ? error.cause : (typeof error.status === "number" ? error.status : 500);
    return res.status(statusCode).json({
      message: error.message,
      stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
      details: error instanceof BadRequestException ? error.details : undefined,
    });
  });

  const httpServer = createServer(app);
  
  // Initialize Realtime Gateway
  const realtimeGateway = new RealtimeGateway(httpServer);
  const io = realtimeGateway.getIO; // Retrieve IO instance via getter

  httpServer.listen(port, () => {
    console.log("app is running on port ", port);
  });
};

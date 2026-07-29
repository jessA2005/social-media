import { Server as SocketServer, Socket } from "socket.io";
import { Server as HttpServer } from "http";
import jwt from "jsonwebtoken";
// import { redisCacheProvider } from "../common/cache";

export class RealtimeGateway {
  private io: SocketServer;

  constructor(httpServer: HttpServer) {
    this.io = new SocketServer(httpServer, {
      cors: {
        origin: "*",
      },
    });

    // Authentication Middleware
    this.io.use((socket: Socket, next) => {
      try {
        const token = socket.handshake.auth?.token || socket.handshake.headers?.token;
        if (!token) {
          return next(new Error("Authentication error: No token provided"));
        }
        const payload = jwt.verify(token, process.env.JWT_SECRET || "default_secret") as { sub: string, email: string };
        socket.data.user = payload;
        next();
      } catch (err) {
        next(new Error("Authentication error: Invalid token"));
      }
    });

    this.registerEvents();
  }

  private registerEvents() {
    this.io.on("connection", async (socket: Socket) => {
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

  public get getIO(): SocketServer {
    return this.io;
  }
}

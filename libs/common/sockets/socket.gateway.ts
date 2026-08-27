import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@WebSocketGateway({
  cors: {
    origin: '*', // or your frontend domain
  },
  namespace: '/',
})
export class SocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  constructor(private configService: ConfigService) {
    console.log('✅ SocketGateway initialized');
  }
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(SocketGateway.name);

  // 👇 In-memory map of connected users (userId → socket.id)
  private connectedUsers = new Map<string, string>();

  handleConnection(client: Socket) {
    let staticToken =
      (client.handshake.query.staticToken as string) ||
      (client.handshake.headers['authorization'] as string);
    if (staticToken === this.configService.get<string>('STATIC_AUTH_TOKEN')) {
      client.data.user = { id: staticToken, isStatic: true };
      return;
    }
    const userId = client.handshake.query.userId as string;

    if (userId) {
      this.connectedUsers.set(userId, client.id);
      this.logger.log(`User connected: ${userId} (socket: ${client.id})`);
    } else {
      this.logger.warn(`Connection rejected — no userId provided`);
      client.disconnect(true);
    }
  }

  handleDisconnect(client: Socket) {
    const userId = Array.from(this.connectedUsers.entries()).find(
      ([, socketId]) => socketId === client.id,
    )?.[0];

    if (userId) {
      this.connectedUsers.delete(userId);
      this.logger.log(`User disconnected: ${userId}`);
    }
  }

  /**
   * Emit a notification or event to a specific connected user.
   * Called from NotificationService or any other service.
   */
  emitToUser(userId: string, payload: Record<string, any>) {
    const socketId = this.connectedUsers.get(userId);
    if (socketId) {
      this.server.to(socketId).emit('notification', payload);
      this.logger.log(`Sent notification to user ${userId}: ${JSON.stringify(payload)}`);
    } else {
      this.logger.warn(`User ${userId} not connected — skipping socket emit`);
    }
  }

  /**
   * Optional: broadcast to all users (system-level event)
   */
  broadcast(event: string, payload: Record<string, any>) {
    this.server.emit(event, payload);
    this.logger.log(`Broadcast event "${event}" sent to all connected clients`);
  }

  @SubscribeMessage('healthRequest')
  handleRequest(client: Socket, payload: any): void {
    this.server.emit(`healthValues:${payload._id}`, payload);
  }
}

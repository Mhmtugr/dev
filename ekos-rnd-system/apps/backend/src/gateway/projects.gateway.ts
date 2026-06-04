import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as jwt from 'jsonwebtoken';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  userEmail?: string;
  userFullName?: string;
  tenantId?: string;
  userName?: string;
}

@Injectable()
@WebSocketGateway({
  namespace: '/projects',
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3001',
    credentials: true,
  },
})
export class ProjectsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(ProjectsGateway.name);
  private activeCursors = new Map<string, any>();

  constructor(private prisma: PrismaService) {}

  async handleConnection(socket: AuthenticatedSocket) {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];

      if (!token) {
        socket.disconnect();
        return;
      }

      const decoded: any = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');

      socket.userId = decoded.sub;
      socket.userEmail = decoded.email;
      socket.tenantId = decoded.tenantId;
      socket.userName = decoded.email;

      // Fetch user full name
      const user = await this.prisma.user.findUnique({
        where: { id: decoded.sub },
      });

      if (user) {
        socket.userName = user.fullName;
      }

      socket.join(`tenant:${decoded.tenantId}`);

      this.logger.log(`✅ User connected: ${decoded.email} (${socket.id})`);

      // Broadcast updated user list
      await this.broadcastActiveUsers(decoded.tenantId);
    } catch (error) {
      this.logger.error(`❌ Connection error: ${error.message}`);
      socket.disconnect();
    }
  }

  async handleDisconnect(socket: AuthenticatedSocket) {
    if (socket.tenantId) {
      this.logger.log(`❌ User disconnected: ${socket.userEmail} (${socket.id})`);

      // Clean up cursors for this user
      for (const [key, value] of this.activeCursors.entries()) {
        if (value.userId === socket.userId) {
          this.activeCursors.delete(key);
        }
      }

      // Broadcast updated user list
      await this.broadcastActiveUsers(socket.tenantId);
    }
  }

  @SubscribeMessage('cursor:start')
  async handleCursorStart(
    @ConnectedSocket() socket: AuthenticatedSocket,
    @MessageBody() data: { rowId: string; tableName: string },
  ) {
    if (!socket.userId) {
      return;
    }

    const cursorKey = `${data.tableName}:${data.rowId}`;
    this.activeCursors.set(`${socket.userId}:${cursorKey}`, {
      userId: socket.userId,
      userName: socket.userName,
      rowId: data.rowId,
      tableName: data.tableName,
      timestamp: Date.now(),
    });

    this.server
      .to(`tenant:${socket.tenantId}`)
      .emit('cursor:active', {
        userId: socket.userId,
        userName: socket.userName,
        rowId: data.rowId,
        tableName: data.tableName,
      });

    this.logger.debug(`👆 Cursor start: ${socket.userName} on ${cursorKey}`);
  }

  @SubscribeMessage('cursor:end')
  async handleCursorEnd(
    @ConnectedSocket() socket: AuthenticatedSocket,
    @MessageBody() data: { rowId: string; tableName: string },
  ) {
    if (!socket.userId) {
      return;
    }

    const cursorKey = `${data.tableName}:${data.rowId}`;
    this.activeCursors.delete(`${socket.userId}:${cursorKey}`);

    this.server
      .to(`tenant:${socket.tenantId}`)
      .emit('cursor:inactive', {
        userId: socket.userId,
        rowId: data.rowId,
        tableName: data.tableName,
      });

    this.logger.debug(`👆 Cursor end: ${socket.userName} on ${cursorKey}`);
  }

  @SubscribeMessage('data:updated')
  async handleDataUpdate(
    @ConnectedSocket() socket: AuthenticatedSocket,
    @MessageBody()
    data: {
      table: string;
      action: string;
      recordId: string;
      newValue: Record<string, any>;
    },
  ) {
    if (!socket.tenantId) {
      return;
    }

    // Broadcast to all clients in this tenant
    this.server.to(`tenant:${socket.tenantId}`).emit('data:updated', {
      table: data.table,
      action: data.action,
      recordId: data.recordId,
      newValue: data.newValue,
      updatedAt: new Date(),
    });

    this.logger.debug(`🔄 Data updated: ${data.table} ${data.recordId}`);
  }

  private async broadcastActiveUsers(tenantId: string) {
    const now = new Date();

    const activeSessions = await this.prisma.userSession.findMany({
      where: {
        tenantId,
        expiresAt: {
          gt: now,
        },
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
          },
        },
      },
      distinct: ['userId'],
      take: 100,
    });

    const users = activeSessions.map((session) => ({
      id: session.user.id,
      fullName: session.user.fullName,
      email: session.user.email,
    }));

    this.server.to(`tenant:${tenantId}`).emit('users:online', {
      count: users.length,
      users,
    });

    this.logger.debug(`📊 Broadcast users online: ${users.length} users in tenant ${tenantId}`);
  }
}

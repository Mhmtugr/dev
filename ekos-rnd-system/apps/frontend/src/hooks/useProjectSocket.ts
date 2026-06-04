import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/store/authStore';

export interface UsersOnlineEvent {
  count: number;
  users: Array<{ id: string; fullName: string; email: string }>;
}

export interface CursorActiveEvent {
  userId: string;
  userName: string;
  rowId: string;
  tableName: string;
}

interface UseProjectSocketReturn {
  socket: Socket | null;
  isConnected: boolean;
  onlineUsers: UsersOnlineEvent | null;
  activeCursors: Map<string, CursorActiveEvent>;
  emitCursorStart: (rowId: string, tableName: string) => void;
  emitCursorEnd: (rowId: string, tableName: string) => void;
  subscribeToDataUpdates: (callback: (data: any) => void) => () => void;
}

export function useProjectSocket(): UseProjectSocketReturn {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<UsersOnlineEvent | null>(null);
  const [activeCursors, setActiveCursors] = useState<Map<string, CursorActiveEvent>>(new Map());
  const token = useAuthStore((state) => state.token);

  useEffect(() => {
    if (!token) {
      return;
    }

    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3000';

    const socket = io(`${wsUrl}/projects`, {
      auth: {
        token,
      },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    });

    socket.on('connect', () => {
      setIsConnected(true);
      console.log('✅ WebSocket connected');
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
      console.log('❌ WebSocket disconnected');
    });

    socket.on('users:online', (data: UsersOnlineEvent) => {
      setOnlineUsers(data);
    });

    socket.on('cursor:active', (data: CursorActiveEvent) => {
      setActiveCursors((prev) => {
        const newMap = new Map(prev);
        newMap.set(`${data.userId}:${data.tableName}:${data.rowId}`, data);
        return newMap;
      });
    });

    socket.on('cursor:inactive', (data: { userId: string; rowId: string; tableName: string }) => {
      setActiveCursors((prev) => {
        const newMap = new Map(prev);
        newMap.delete(`${data.userId}:${data.tableName}:${data.rowId}`);
        return newMap;
      });
    });

    socket.on('error', (error) => {
      console.error('❌ WebSocket error:', error);
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
    };
  }, [token]);

  const emitCursorStart = (rowId: string, tableName: string) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('cursor:start', { rowId, tableName });
    }
  };

  const emitCursorEnd = (rowId: string, tableName: string) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('cursor:end', { rowId, tableName });
    }
  };

  const subscribeToDataUpdates = (callback: (data: any) => void) => {
    if (!socketRef.current) {
      return () => {};
    }

    socketRef.current.on('data:updated', callback);

    return () => {
      socketRef.current?.off('data:updated', callback);
    };
  };

  return {
    socket: socketRef.current,
    isConnected,
    onlineUsers,
    activeCursors,
    emitCursorStart,
    emitCursorEnd,
    subscribeToDataUpdates,
  };
}

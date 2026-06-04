import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditLogEntity, AuditAction, PaginatedResponse } from '@ekos-rnd-system/shared';

@Injectable()
export class AuditService {
  constructor(private prisma: PrismaService) {}

  async findAll(
    tenantId: string,
    page: number = 1,
    pageSize: number = 10,
    tableName?: string,
    userId?: string,
  ): Promise<PaginatedResponse<AuditLogEntity>> {
    const skip = (page - 1) * pageSize;

    const where: any = { tenantId };
    if (tableName) {
      where.tableName = tableName;
    }
    if (userId) {
      where.userId = userId;
    }

    const [total, logs] = await Promise.all([
      this.prisma.auditLog.count({ where }),
      this.prisma.auditLog.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              fullName: true,
            },
          },
        },
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return {
      data: logs as any,
      total,
      page,
      pageSize,
      hasMore: skip + logs.length < total,
    };
  }

  async findByRecord(
    recordId: string,
    tenantId: string,
    page: number = 1,
    pageSize: number = 10,
  ): Promise<PaginatedResponse<AuditLogEntity>> {
    const skip = (page - 1) * pageSize;

    const where = { recordId, tenantId };

    const [total, logs] = await Promise.all([
      this.prisma.auditLog.count({ where }),
      this.prisma.auditLog.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              fullName: true,
            },
          },
        },
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return {
      data: logs as any,
      total,
      page,
      pageSize,
      hasMore: skip + logs.length < total,
    };
  }
}

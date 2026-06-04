import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UserRole, PaginatedResponse } from '@ekos-rnd-system/shared';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findAll(
    tenantId: string,
    page: number = 1,
    pageSize: number = 10,
  ): Promise<PaginatedResponse<any>> {
    const skip = (page - 1) * pageSize;

    const [total, users] = await Promise.all([
      this.prisma.user.count({ where: { tenantId } }),
      this.prisma.user.findMany({
        where: { tenantId },
        select: {
          id: true,
          email: true,
          fullName: true,
          role: true,
          isActive: true,
          createdAt: true,
        },
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return {
      data: users,
      total,
      page,
      pageSize,
      hasMore: skip + users.length < total,
    };
  }

  async getActiveUsers(tenantId: string): Promise<any[]> {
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
    });

    return activeSessions.map((session) => session.user);
  }

  async findById(id: string, tenantId: string): Promise<any> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user || user['tenantId'] !== tenantId) {
      throw new NotFoundException('User not found');
    }

    return user;
  }
}

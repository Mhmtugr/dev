import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProjectDto, UpdateProjectDto } from './projects.dto';
import { ProjectEntity, PaginatedResponse } from '@ekos-rnd-system/shared';

@Injectable()
export class ProjectsService {
  constructor(private prisma: PrismaService) {}

  async create(
    data: CreateProjectDto,
    userId: string,
    tenantId: string,
  ): Promise<ProjectEntity> {
    // Validate PM exists and belongs to tenant
    const pm = await this.prisma.user.findUnique({
      where: { id: data.pmId },
    });

    if (!pm || pm.tenantId !== tenantId) {
      throw new BadRequestException('Project Manager not found in your tenant');
    }

    // Check for duplicate project number within tenant
    const existingProject = await this.prisma.project.findUnique({
      where: {
        projectNo_tenantId: {
          projectNo: data.projectNo,
          tenantId,
        },
      },
    });

    if (existingProject) {
      throw new BadRequestException('Project number already exists in your tenant');
    }

    const project = await this.prisma.project.create({
      data: {
        projectNo: data.projectNo,
        name: data.name,
        description: data.description,
        type: data.type,
        requester: data.requester,
        pmId: data.pmId,
        tenantId,
        startDate: new Date(data.startDate),
        deadline: new Date(data.deadline),
        priority: data.priority || 'MEDIUM',
      },
    });

    // Audit log
    await this.createAuditLog(
      userId,
      'CREATE',
      'Project',
      project.id,
      null,
      project,
      tenantId,
    );

    return project;
  }

  async findAll(
    tenantId: string,
    page: number = 1,
    pageSize: number = 10,
    status?: string,
  ): Promise<PaginatedResponse<ProjectEntity>> {
    const skip = (page - 1) * pageSize;

    const where: any = { tenantId };
    if (status) {
      where.status = status;
    }

    const [total, projects] = await Promise.all([
      this.prisma.project.count({ where }),
      this.prisma.project.findMany({
        where,
        include: {
          pm: {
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
      data: projects as any,
      total,
      page,
      pageSize,
      hasMore: skip + projects.length < total,
    };
  }

  async findById(id: string, tenantId: string): Promise<ProjectEntity & { phases: any[]; tests: any[] }> {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
        pm: {
          select: { id: true, email: true, fullName: true },
        },
        phases: {
          include: {
            responsible: {
              select: { id: true, email: true, fullName: true },
            },
          },
          orderBy: { startDate: 'asc' },
        },
        tests: {
          orderBy: { testDate: 'desc' },
        },
      },
    });

    if (!project || project.tenantId !== tenantId) {
      throw new NotFoundException('Project not found');
    }

    return project as any;
  }

  async update(
    id: string,
    data: UpdateProjectDto,
    userId: string,
    tenantId: string,
  ): Promise<ProjectEntity> {
    const project = await this.prisma.project.findUnique({
      where: { id },
    });

    if (!project || project.tenantId !== tenantId) {
      throw new NotFoundException('Project not found');
    }

    // If PM is being changed, validate new PM exists and belongs to tenant
    if (data.pmId && data.pmId !== project.pmId) {
      const newPm = await this.prisma.user.findUnique({
        where: { id: data.pmId },
      });

      if (!newPm || newPm.tenantId !== tenantId) {
        throw new BadRequestException('Project Manager not found in your tenant');
      }
    }

    const updateData: any = {
      ...data,
    };

    if (data.startDate) {
      updateData.startDate = new Date(data.startDate);
    }

    if (data.deadline) {
      updateData.deadline = new Date(data.deadline);
    }

    const updatedProject = await this.prisma.project.update({
      where: { id },
      data: updateData,
    });

    // Audit log
    await this.createAuditLog(
      userId,
      'UPDATE',
      'Project',
      id,
      project,
      updatedProject,
      tenantId,
    );

    return updatedProject;
  }

  async delete(id: string, userId: string, tenantId: string): Promise<void> {
    const project = await this.prisma.project.findUnique({
      where: { id },
    });

    if (!project || project.tenantId !== tenantId) {
      throw new NotFoundException('Project not found');
    }

    await this.prisma.project.delete({
      where: { id },
    });

    // Audit log
    await this.createAuditLog(userId, 'DELETE', 'Project', id, project, null, tenantId);
  }

  private async createAuditLog(
    userId: string,
    action: string,
    tableName: string,
    recordId: string,
    oldValue: any,
    newValue: any,
    tenantId: string,
  ) {
    await this.prisma.auditLog.create({
      data: {
        userId,
        action: action as any,
        tableName,
        recordId,
        oldValue: oldValue ? JSON.parse(JSON.stringify(oldValue)) : null,
        newValue: newValue ? JSON.parse(JSON.stringify(newValue)) : null,
        tenantId,
        projectId: tableName === 'Project' ? recordId : undefined,
      },
    });
  }
}

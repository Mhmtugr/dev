import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePhaseDto, UpdatePhaseDto } from './phases.dto';
import { ProjectPhaseEntity } from '@ekos-rnd-system/shared';

@Injectable()
export class PhasesService {
  constructor(private prisma: PrismaService) {}

  async create(
    projectId: string,
    data: CreatePhaseDto,
    userId: string,
    tenantId: string,
  ): Promise<ProjectPhaseEntity> {
    // Verify project exists and belongs to tenant
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project || project.tenantId !== tenantId) {
      throw new NotFoundException('Project not found');
    }

    // Verify responsible user exists and belongs to tenant
    const responsible = await this.prisma.user.findUnique({
      where: { id: data.responsibleId },
    });

    if (!responsible || responsible.tenantId !== tenantId) {
      throw new BadRequestException('Responsible user not found in your tenant');
    }

    const startDate = new Date(data.startDate);
    const endDate = new Date(data.endDate);

    if (startDate >= endDate) {
      throw new BadRequestException('Start date must be before end date');
    }

    const phase = await this.prisma.projectPhase.create({
      data: {
        projectId,
        phaseName: data.phaseName,
        responsibleId: data.responsibleId,
        tenantId,
        startDate,
        endDate,
        notes: data.notes,
      },
      include: {
        responsible: {
          select: { id: true, email: true, fullName: true },
        },
      },
    });

    // Audit log
    await this.createAuditLog(
      userId,
      'CREATE',
      'ProjectPhase',
      phase.id,
      null,
      phase,
      tenantId,
      projectId,
    );

    return phase as any;
  }

  async findByProjectId(
    projectId: string,
    tenantId: string,
  ): Promise<ProjectPhaseEntity[]> {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project || project.tenantId !== tenantId) {
      throw new NotFoundException('Project not found');
    }

    return this.prisma.projectPhase.findMany({
      where: { projectId, tenantId },
      include: {
        responsible: {
          select: { id: true, email: true, fullName: true },
        },
      },
      orderBy: { startDate: 'asc' },
    }) as any;
  }

  async findById(
    projectId: string,
    phaseId: string,
    tenantId: string,
  ): Promise<ProjectPhaseEntity> {
    const phase = await this.prisma.projectPhase.findUnique({
      where: { id: phaseId },
      include: {
        responsible: {
          select: { id: true, email: true, fullName: true },
        },
      },
    });

    if (!phase || phase.projectId !== projectId || phase.tenantId !== tenantId) {
      throw new NotFoundException('Phase not found');
    }

    return phase as any;
  }

  async update(
    projectId: string,
    phaseId: string,
    data: UpdatePhaseDto,
    userId: string,
    tenantId: string,
  ): Promise<ProjectPhaseEntity> {
    const phase = await this.prisma.projectPhase.findUnique({
      where: { id: phaseId },
    });

    if (!phase || phase.projectId !== projectId || phase.tenantId !== tenantId) {
      throw new NotFoundException('Phase not found');
    }

    // Verify responsible user if being changed
    if (data.responsibleId && data.responsibleId !== phase.responsibleId) {
      const responsible = await this.prisma.user.findUnique({
        where: { id: data.responsibleId },
      });

      if (!responsible || responsible.tenantId !== tenantId) {
        throw new BadRequestException('Responsible user not found in your tenant');
      }
    }

    // Validate dates if being changed
    if (data.startDate || data.endDate) {
      const startDate = data.startDate ? new Date(data.startDate) : phase.startDate;
      const endDate = data.endDate ? new Date(data.endDate) : phase.endDate;

      if (startDate >= endDate) {
        throw new BadRequestException('Start date must be before end date');
      }
    }

    const updateData: any = { ...data };

    if (data.startDate) {
      updateData.startDate = new Date(data.startDate);
    }

    if (data.endDate) {
      updateData.endDate = new Date(data.endDate);
    }

    const updatedPhase = await this.prisma.projectPhase.update({
      where: { id: phaseId },
      data: updateData,
    });

    // Audit log
    await this.createAuditLog(
      userId,
      'UPDATE',
      'ProjectPhase',
      phaseId,
      phase,
      updatedPhase,
      tenantId,
      projectId,
    );

    return updatedPhase as any;
  }

  async delete(
    projectId: string,
    phaseId: string,
    userId: string,
    tenantId: string,
  ): Promise<void> {
    const phase = await this.prisma.projectPhase.findUnique({
      where: { id: phaseId },
    });

    if (!phase || phase.projectId !== projectId || phase.tenantId !== tenantId) {
      throw new NotFoundException('Phase not found');
    }

    await this.prisma.projectPhase.delete({
      where: { id: phaseId },
    });

    // Audit log
    await this.createAuditLog(
      userId,
      'DELETE',
      'ProjectPhase',
      phaseId,
      phase,
      null,
      tenantId,
      projectId,
    );
  }

  private async createAuditLog(
    userId: string,
    action: string,
    tableName: string,
    recordId: string,
    oldValue: any,
    newValue: any,
    tenantId: string,
    projectId: string,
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
        projectId,
        phaseId: tableName === 'ProjectPhase' ? recordId : undefined,
      },
    });
  }
}

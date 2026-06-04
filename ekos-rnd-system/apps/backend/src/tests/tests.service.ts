import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTestDto, UpdateTestDto } from './tests.dto';
import { TechnicalTestEntity } from '@ekos-rnd-system/shared';

@Injectable()
export class TestsService {
  constructor(private prisma: PrismaService) {}

  async create(
    projectId: string,
    data: CreateTestDto,
    userId: string,
    tenantId: string,
  ): Promise<TechnicalTestEntity> {
    // Verify project exists and belongs to tenant
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project || project.tenantId !== tenantId) {
      throw new NotFoundException('Project not found');
    }

    const test = await this.prisma.technicalTest.create({
      data: {
        projectId,
        testName: data.testName,
        laboratory: data.laboratory,
        tenantId,
        testDate: new Date(data.testDate),
        result: data.result || 'WAIT',
        notes: data.notes,
      },
    });

    // Audit log
    await this.createAuditLog(
      userId,
      'CREATE',
      'TechnicalTest',
      test.id,
      null,
      test,
      tenantId,
      projectId,
    );

    return test;
  }

  async findByProjectId(
    projectId: string,
    tenantId: string,
  ): Promise<TechnicalTestEntity[]> {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project || project.tenantId !== tenantId) {
      throw new NotFoundException('Project not found');
    }

    return this.prisma.technicalTest.findMany({
      where: { projectId, tenantId },
      orderBy: { testDate: 'desc' },
    });
  }

  async findById(
    projectId: string,
    testId: string,
    tenantId: string,
  ): Promise<TechnicalTestEntity> {
    const test = await this.prisma.technicalTest.findUnique({
      where: { id: testId },
    });

    if (!test || test.projectId !== projectId || test.tenantId !== tenantId) {
      throw new NotFoundException('Test not found');
    }

    return test;
  }

  async update(
    projectId: string,
    testId: string,
    data: UpdateTestDto,
    userId: string,
    tenantId: string,
  ): Promise<TechnicalTestEntity> {
    const test = await this.prisma.technicalTest.findUnique({
      where: { id: testId },
    });

    if (!test || test.projectId !== projectId || test.tenantId !== tenantId) {
      throw new NotFoundException('Test not found');
    }

    const updateData: any = { ...data };

    if (data.testDate) {
      updateData.testDate = new Date(data.testDate);
    }

    const updatedTest = await this.prisma.technicalTest.update({
      where: { id: testId },
      data: updateData,
    });

    // Audit log
    await this.createAuditLog(
      userId,
      'UPDATE',
      'TechnicalTest',
      testId,
      test,
      updatedTest,
      tenantId,
      projectId,
    );

    return updatedTest;
  }

  async delete(
    projectId: string,
    testId: string,
    userId: string,
    tenantId: string,
  ): Promise<void> {
    const test = await this.prisma.technicalTest.findUnique({
      where: { id: testId },
    });

    if (!test || test.projectId !== projectId || test.tenantId !== tenantId) {
      throw new NotFoundException('Test not found');
    }

    await this.prisma.technicalTest.delete({
      where: { id: testId },
    });

    // Audit log
    await this.createAuditLog(
      userId,
      'DELETE',
      'TechnicalTest',
      testId,
      test,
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
        testId: tableName === 'TechnicalTest' ? recordId : undefined,
      },
    });
  }
}

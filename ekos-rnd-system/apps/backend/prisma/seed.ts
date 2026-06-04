import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create default tenant
  const tenant = await prisma.tenant.upsert({
    where: { slug: 'ekos-default' },
    update: {},
    create: {
      name: 'EKOS ELEKTRİK',
      slug: 'ekos-default',
    },
  });
  console.log('✅ Created/Updated tenant:', tenant.name);

  // Create users
  const hashedPassword = await bcrypt.hash('Test@123456', 10);

  const adminUser = await prisma.user.upsert({
    where: { email_tenantId: { email: 'admin@ekos.com', tenantId: tenant.id } },
    update: {},
    create: {
      email: 'admin@ekos.com',
      password: hashedPassword,
      fullName: 'Sistem Yöneticisi',
      role: 'ADMIN',
      tenantId: tenant.id,
    },
  });
  console.log('✅ Created/Updated admin user:', adminUser.fullName);

  const pmUser = await prisma.user.upsert({
    where: { email_tenantId: { email: 'ersegun.kaptan@ekos.com', tenantId: tenant.id } },
    update: {},
    create: {
      email: 'ersegun.kaptan@ekos.com',
      password: hashedPassword,
      fullName: 'Ersegun Kaptan',
      role: 'PM',
      tenantId: tenant.id,
    },
  });
  console.log('✅ Created/Updated PM user:', pmUser.fullName);

  const pmUser2 = await prisma.user.upsert({
    where: { email_tenantId: { email: 'batuhan.keskin@ekos.com', tenantId: tenant.id } },
    update: {},
    create: {
      email: 'batuhan.keskin@ekos.com',
      password: hashedPassword,
      fullName: 'Batuhan KESKİN',
      role: 'PM',
      tenantId: tenant.id,
    },
  });
  console.log('✅ Created/Updated PM user:', pmUser2.fullName);

  const engineerUser = await prisma.user.upsert({
    where: { email_tenantId: { email: 'engineer@ekos.com', tenantId: tenant.id } },
    update: {},
    create: {
      email: 'engineer@ekos.com',
      password: hashedPassword,
      fullName: 'Mühendis User',
      role: 'ENGINEER',
      tenantId: tenant.id,
    },
  });
  console.log('✅ Created/Updated engineer user:', engineerUser.fullName);

  // Create projects from Excel data
  const project1 = await prisma.project.upsert({
    where: { projectNo_tenantId: { projectNo: 'P-2022-01', tenantId: tenant.id } },
    update: {},
    create: {
      projectNo: 'P-2022-01',
      name: '36 kV 2500 A 31,5 kA Vakum Tüplü Kesicili şalt cihazı tasarımı',
      description: 'Yüksek gerilim kesici tasarım ve geliştirme projesi',
      type: '36 kV 2500 A 31,5 kA Vakum Tüplü',
      requester: 'İç Talep',
      pmId: pmUser.id,
      tenantId: tenant.id,
      startDate: new Date('2022-01-01'),
      deadline: new Date('2023-01-01'),
      status: 'COMPLETED',
      priority: 'HIGH',
    },
  });
  console.log('✅ Created/Updated project:', project1.projectNo);

  // Create phases for project 1
  const phases = [
    {
      phaseName: 'Müşteri ihtiyaç analizi',
      startDate: new Date('2022-01-01'),
      endDate: new Date('2022-02-15'),
    },
    {
      phaseName: 'Rakip ürün inceleme',
      startDate: new Date('2022-01-02'),
      endDate: new Date('2022-03-15'),
    },
    {
      phaseName: 'Teknik fizibilite',
      startDate: new Date('2022-03-15'),
      endDate: new Date('2022-04-30'),
    },
    {
      phaseName: 'Ürün mimarisi',
      startDate: new Date('2022-01-05'),
      endDate: new Date('2022-06-15'),
    },
    {
      phaseName: 'Mekanik yerleşim',
      startDate: new Date('2022-06-15'),
      endDate: new Date('2022-08-31'),
    },
  ];

  for (const phaseData of phases) {
    await prisma.projectPhase.upsert({
      where: {
        projectId_phaseName: {
          projectId: project1.id,
          phaseName: phaseData.phaseName,
        },
      },
      update: {},
      create: {
        projectId: project1.id,
        phaseName: phaseData.phaseName,
        responsibleId: engineerUser.id,
        tenantId: tenant.id,
        startDate: phaseData.startDate,
        endDate: phaseData.endDate,
        completionPct: 100,
        status: 'COMPLETED',
      },
    });
  }
  console.log('✅ Created/Updated project phases');

  // Create technical tests
  const tests = [
    {
      testName: 'Dielektrik Tip Testleri',
      laboratory: 'İç Test Lab',
      testDate: new Date('2022-09-01'),
      result: 'SUCCESS',
    },
    {
      testName: 'Elektrik Artış Testleri',
      laboratory: 'İç Test Lab',
      testDate: new Date('2022-09-15'),
      result: 'SUCCESS',
    },
    {
      testName: 'Kısa Devre Dayanım Testleri',
      laboratory: 'Harici Lab',
      testDate: new Date('2022-10-01'),
      result: 'SUCCESS',
    },
    {
      testName: 'İç Ark Testleri',
      laboratory: 'Harici Lab',
      testDate: new Date('2022-10-15'),
      result: 'SUCCESS',
    },
  ];

  for (const testData of tests) {
    await prisma.technicalTest.upsert({
      where: {
        projectId_testName: {
          projectId: project1.id,
          testName: testData.testName,
        },
      },
      update: {},
      create: {
        projectId: project1.id,
        testName: testData.testName,
        laboratory: testData.laboratory,
        tenantId: tenant.id,
        testDate: testData.testDate,
        result: testData.result as any,
      },
    });
  }
  console.log('✅ Created/Updated technical tests');

  console.log('🎉 Database seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Clean up existing data
  console.log("🧹 Cleaning up existing data...");
  await prisma.responseFact.deleteMany();
  await prisma.orgLineage.deleteMany();
  await prisma.orgUnitDim.deleteMany();
  await prisma.employeeDim.deleteMany();
  
  console.log("🌱 Seeding database...");

  // Seed employees
  await prisma.employeeDim.createMany({
    data: [
      {
        employeeId: "E001",
        validFrom: new Date("2025-01-01"),
        validTo: new Date("2025-06-30"),
        ageYears: 30,
        tenureDays: 400,
        grade: "A",
        role: "Sales Rep",
        performanceRating: "Good",
      },
      {
        employeeId: "E001",
        validFrom: new Date("2025-07-01"),
        validTo: null,
        ageYears: 31,
        tenureDays: 600,
        grade: "A",
        role: "Growth Rep",
        performanceRating: "Excellent",
      },
      {
        employeeId: "E002",
        validFrom: new Date("2025-01-01"),
        validTo: null,
        ageYears: 28,
        tenureDays: 200,
        grade: "B",
        role: "Sales Rep",
        performanceRating: "Average",
      },
    ],
  });

  // Seed org units (rename + split)
  const salesV10 = await prisma.orgUnitDim.create({
    data: {
      orgUnitId: "O-SALES",
      name: "Sales",
      validFrom: new Date("2025-01-01"),
      validTo: new Date("2025-06-30"),
    },
  });
  const growthV11 = await prisma.orgUnitDim.create({
    data: {
      orgUnitId: "O-GROWTH",
      name: "Growth",
      validFrom: new Date("2025-07-01"),
      validTo: null,
      parentOrgUnitVersionId: null,
    },
  });
  const perfMktV12 = await prisma.orgUnitDim.create({
    data: {
      orgUnitId: "O-PERFMKT",
      name: "PerfMkt",
      validFrom: new Date("2025-08-01"),
      validTo: null,
      parentOrgUnitVersionId: growthV11.orgUnitVersionId,
    },
  });
  const directSalesV13 = await prisma.orgUnitDim.create({
    data: {
      orgUnitId: "O-DIRECT",
      name: "DirectSales",
      validFrom: new Date("2025-08-01"),
      validTo: null,
      parentOrgUnitVersionId: growthV11.orgUnitVersionId,
    },
  });

  // Org lineage
  await prisma.orgLineage.create({
    data: {
      fromOrgUnitVersionId: salesV10.orgUnitVersionId,
      toOrgUnitVersionId: growthV11.orgUnitVersionId,
      reason: "rename",
      weight: 1,
    },
  });
  await prisma.orgLineage.createMany({
    data: [
      {
        fromOrgUnitVersionId: growthV11.orgUnitVersionId,
        toOrgUnitVersionId: perfMktV12.orgUnitVersionId,
        reason: "split",
        weight: 0.5,
      },
      {
        fromOrgUnitVersionId: growthV11.orgUnitVersionId,
        toOrgUnitVersionId: directSalesV13.orgUnitVersionId,
        reason: "split",
        weight: 0.5,
      },
    ],
  });

  // Seed responses
  await prisma.responseFact.createMany({
    data: [
      {
        responseId: "R1",
        surveyId: "S1",
        respondentEmployeeId: "E001",
        responseTime: new Date("2025-03-15T10:00:00Z"),
        employeeVersionId: 1,
        orgUnitVersionId: salesV10.orgUnitVersionId,
        answersJson: { q1: 5, q2: 3 },
        snapshotJson: {
          ageGroup: "30-39",
          tenureBucket: "1-2y",
          grade: "A",
          role: "Sales Rep",
          performanceRating: "Good",
        },
      },
      {
        responseId: "R2",
        surveyId: "S1",
        respondentEmployeeId: "E002",
        responseTime: new Date("2025-07-15T10:00:00Z"),
        employeeVersionId: 3,
        orgUnitVersionId: growthV11.orgUnitVersionId,
        answersJson: { q1: 4, q2: 2 },
        snapshotJson: {
          ageGroup: "20-29",
          tenureBucket: "6-12m",
          grade: "B",
          role: "Sales Rep",
          performanceRating: "Average",
        },
      },
    ],
  });

  console.log("✅ Database seeded successfully!");
  console.log("📊 Created:");
  console.log("  - 3 employee versions (E001 x2, E002 x1)");
  console.log("  - 4 org unit versions (Sales→Growth, PerfMkt, DirectSales)");
  console.log("  - 3 lineage relationships (rename + split)");
  console.log("  - 2 survey responses with snapshots");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

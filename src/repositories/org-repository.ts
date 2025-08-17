import { PrismaClient } from "@prisma/client";

export class OrgRepository {
  private prisma: PrismaClient;

  constructor({ prisma }: { prisma: PrismaClient }) {
    this.prisma = prisma;
  }

  findOrgVersionAsOf(orgUnitId: string, at: Date) {
    return this.prisma.orgUnitDim.findFirst({
      where: {
        orgUnitId,
        validFrom: { lte: at },
        OR: [{ validTo: null }, { validTo: { gt: at } }],
      },
    });
  }

  getLineageFrom(versionId: bigint) {
    return this.prisma.orgLineage.findMany({
      where: { fromOrgUnitVersionId: versionId },
    });
  }
}

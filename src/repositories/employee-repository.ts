import { PrismaClient } from "@prisma/client";

export class EmployeeRepository {
  private prisma: PrismaClient;

  constructor({ prisma }: { prisma: PrismaClient }) {
    this.prisma = prisma;
  }

  findEmployeeVersionAsOf(employeeId: string, at: Date) {
    return this.prisma.employeeDim.findFirst({
      where: {
        employeeId,
        validFrom: { lte: at },
        OR: [{ validTo: null }, { validTo: { gt: at } }],
      },
    });
  }
}

import { PrismaClient } from "@prisma/client";

export class EmployeeRepository {
  constructor(private prisma: PrismaClient) {}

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

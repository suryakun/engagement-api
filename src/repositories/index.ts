import { OrgRepository } from "../repositories/org.repo";
import { EmployeeRepository } from "../repositories/employee.repo";
import { ResponseRepository } from "../repositories/response.repo";

export function buildRepositories({ prisma }: { prisma: any }) {
  return {
    org: new OrgRepository(prisma),
    employee: new EmployeeRepository(prisma),
    response: new ResponseRepository(prisma),
  };
}

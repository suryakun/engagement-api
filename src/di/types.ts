import { ResponsesService } from "../services/responses.service";
import { AnalyticsService } from "../services/analytics.service";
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

export function buildServices({ repositories }: { repositories: any }) {
  return {
    responses: new ResponsesService({
      responseRepo: repositories.response,
      employeeRepo: repositories.employee,
      orgRepo: repositories.org,
    }),
    analytics: new AnalyticsService({
      responseRepo: repositories.response,
      orgService: repositories.org,
    }),
  };
}

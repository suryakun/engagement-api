import { ResponsesService } from "../services/responses.service";
import { AnalyticsService } from "../services/analytics.service";
import { OrgService } from "../services/org.service";

export function buildServices({
  repositories,
}: {
  prisma: any;
  repositories: any;
}) {
  const orgService = new OrgService({ orgRepo: repositories.org });
  
  return {
    responses: new ResponsesService({ responseRepo: repositories.response, employeeRepo: repositories.employee, orgRepo: repositories.org }),
    analytics: new AnalyticsService({ orgService: orgService, responseRepo: repositories.response }),
  };
}

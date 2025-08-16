import { ResponseRepository } from '../repositories/response.repo';
import { BaseService } from './base.service';
import { OrgService } from './org.service';

type AnalyticDeps = {
  responseRepo: ResponseRepository,
  orgService: OrgService
}

export class AnalyticsService extends BaseService<AnalyticDeps> {
  constructor(deps: AnalyticDeps) {
    super(deps);
  }

  async countByOrgHistorical(surveyId: string, orgVersionId: bigint) {
    return this.deps.responseRepo.countByOrgVersion(surveyId, orgVersionId);
  }

  async countByOrgCurrent(surveyId: string, targetCurrentVersionId: bigint) {
    const facts = await this.deps.responseRepo.findAllBySurvey(surveyId);
    const hits: Record<string, number> = {};
    for (const f of facts) {
      const endpoints = await this.deps.orgService.liftToCurrent(f.orgUnitVersionId);
      for (const e of endpoints) {
        hits[String(e.id)] = (hits[String(e.id)] ?? 0) + (e.weight ?? 1);
      }
    }
    return hits[String(targetCurrentVersionId)] ?? 0;
  }
}

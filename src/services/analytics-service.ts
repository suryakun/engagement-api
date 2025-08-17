import { ResponseRepository } from '../repositories/response-repository.js';
import { OrgService } from './org-service.js';

export class AnalyticsService {
  private responseRepository: ResponseRepository;
  private orgService: OrgService;

  constructor({ 
    responseRepository, 
    orgService 
  }: { 
    responseRepository: ResponseRepository;
    orgService: OrgService;
  }) {
    this.responseRepository = responseRepository;
    this.orgService = orgService;
  }

  async countByOrgHistorical(surveyId: string, orgVersionId: bigint) {
    return this.responseRepository.countByOrgVersion(surveyId, orgVersionId);
  }

  async countByOrgCurrent(surveyId: string, targetCurrentVersionId: bigint) {
    const facts = await this.responseRepository.findAllBySurvey(surveyId);
    const hits: Record<string, number> = {};
    for (const f of facts) {
      const endpoints = await this.orgService.liftToCurrent(f.orgUnitVersionId);
      for (const e of endpoints) {
        hits[String(e.id)] = (hits[String(e.id)] ?? 0) + (e.weight ?? 1);
      }
    }
    return hits[String(targetCurrentVersionId)] ?? 0;
  }
}

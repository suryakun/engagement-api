import { BaseController } from './base.controller';
import { Request, Response } from 'express';

export class AnalyticsController extends BaseController<{ services: any }> {
  constructor(deps: { services: any }) {
    super(deps);
  }

  async getHistorical(req: Request, res: Response) {
    const { surveyId, orgVersionId } = req.query;
    const count = await this.deps.services.analytics.countByOrgHistorical(
      String(surveyId),
      BigInt(String(orgVersionId))
    );
    res.json({ count });
  }

  async getCurrent(req: Request, res: Response) {
    const { surveyId, currentOrgVersionId } = req.query;
    const count = await this.deps.services.analytics.countByOrgCurrent(
      String(surveyId),
      BigInt(String(currentOrgVersionId))
    );
    res.json({ count });
  }
}

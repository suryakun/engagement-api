import { createController } from "awilix-express";
import { Request, Response } from "express";

export default createController(({ services }) => ({
  getHistorical: {
    path: "/analytics/historical",
    async handler(req: Request, res: Response) {
      const { surveyId, orgVersionId } = req.query;
      const count = await services.analytics.countByOrgHistorical(
        String(surveyId),
        BigInt(String(orgVersionId)),
      );
      res.json({ count });
    },
  },
  getCurrent: {
    path: "/analytics/current",
    async handler(req: Request, res: Response) {
      const { surveyId, currentOrgVersionId } = req.query;
      const count = await services.analytics.countByOrgCurrent(
        String(surveyId),
        BigInt(String(currentOrgVersionId)),
      );
      res.json({ count });
    },
  },
})).prefix("/api");

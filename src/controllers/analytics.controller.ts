import { Request, Response } from 'express';

interface Dependencies {
  analyticsService: any;
}

console.log('Loading analytics controller...');

class AnalyticsController {
  constructor(private deps: Dependencies) {
    console.log('Creating analytics controller with deps:', Object.keys(deps));
    console.log('Dependencies available:', deps);
  }

  async getByMode(req: Request, res: Response) {
    console.log('GET /analytics/:mode called with mode:', req.params.mode);
    try {
      const { mode } = req.params;
      const { surveyId, orgVersionId, currentOrgVersionId } = req.query;
      
      let result;
      if (mode === 'historical') {
        result = await this.deps.analyticsService.countByOrgHistorical(
          surveyId as string,
          BigInt(orgVersionId as string)
        );
      } else if (mode === 'current') {
        result = await this.deps.analyticsService.countByOrgCurrent(
          surveyId as string,
          BigInt(currentOrgVersionId as string)
        );
      } else {
        return res.status(400).json({ error: 'Invalid mode. Use historical or current.' });
      }
      
      res.json(result);
    } catch (error) {
      console.error('Error getting analytics:', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: 'Internal server error', details: message });
    }
  }
}

export default AnalyticsController;

import express from "express";
import { createAppContainer } from './di/container.js';
import ResponsesController from './controllers/responses.controller.js';
// import AnalyticsController from './controllers/analytics.controller.js';

const app = express();
const container = createAppContainer();

app.use(express.json());

// Initialize controllers with DI
const responsesController = new ResponsesController({
  responsesService: container.responsesService
});

// const analyticsController = new AnalyticsController({
//   analyticsService: container.analyticsService
// });

// Health check route
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// API Routes using controllers
app.post('/api/responses', (req, res) => responsesController.post(req, res));

// Analytics route (temporarily direct until controller issue is resolved)
app.get('/api/analytics/:mode', async (req, res) => {
  try {
    const analyticsService = container.analyticsService;
    
    const { mode } = req.params;
    const { surveyId, orgVersionId, currentOrgVersionId } = req.query;
    
    let result;
    if (mode === 'historical') {
      result = await analyticsService.countByOrgHistorical(
        surveyId as string,
        BigInt(orgVersionId as string)
      );
    } else if (mode === 'current') {
      result = await analyticsService.countByOrgCurrent(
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
});

// app.get('/api/analytics/:mode', (req, res) => analyticsController.getByMode(req, res));

export default app;

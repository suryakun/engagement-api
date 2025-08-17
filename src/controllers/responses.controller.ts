import { Request, Response } from 'express';

interface Dependencies {
  responsesService: any;
}

console.log('Loading responses controller...');

export default class ResponsesController {
  constructor(private deps: Dependencies) {
    console.log('Creating responses controller with deps:', Object.keys(deps));
    console.log('Dependencies available:', deps);
  }

  async post(req: Request, res: Response) {
    console.log('POST /responses called');
    try {
      const dto = req.body;
      const created = await this.deps.responsesService.createResponse(dto);
    
      // Handle BigInt serialization
      const response = JSON.parse(JSON.stringify(created, (key, value) =>
        typeof value === 'bigint' ? value.toString() : value
      ));
      
      res.status(201).json(response);
    } catch (error) {
      console.error('Error creating response:', error);
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: 'Internal server error', details: message });
    }
  }
}

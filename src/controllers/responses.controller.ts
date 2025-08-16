import { BaseController } from './base.controller';
import { Request, Response } from 'express';

export class ResponsesController extends BaseController<{ services: any }> {
  constructor(deps: { services: any }) {
    super(deps);
  }

  async create(req: Request, res: Response) {
    // TODO: validate body with zod
    const dto = req.body;
    const created = await this.deps.services.responses.createResponse(dto);
    res.status(201).json(created);
  }
}

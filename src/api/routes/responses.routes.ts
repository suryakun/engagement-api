import { createController } from "awilix-express";
import { Request, Response } from "express";

export default createController(({ services }) => ({
  post: {
    path: "/responses",
    async handler(req: Request, res: Response) {
      // TODO: validate body with zod
      const dto = req.body;
      const created = await services.responses.createResponse(dto);
      res.status(201).json(created);
    },
  },
})).prefix("/api");

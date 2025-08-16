import express from "express";
import { scope } from "./api/middlewares/scope.middleware";
import { loadControllers } from 'awilix-express';

const app = express();
app.use(express.json());
app.use(scope);
app.use(loadControllers('./api/routes/responses.routes', { cwd: __dirname }));
app.use(loadControllers('./api/routes/analytics.routes', { cwd: __dirname }));

export default app;

import { scopePerRequest } from "awilix-express";
import { createAppContainer } from "../../di/container";

export const scope = scopePerRequest(createAppContainer());

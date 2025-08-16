import { createContainer, asFunction, Lifetime } from "awilix";
import { PrismaClient } from "@prisma/client";
import { buildRepositories } from "../repositories";
import { buildServices } from "../services";

export function createAppContainer() {
  const container = createContainer({ injectionMode: "CLASSIC" });

  container.register({
    prisma: asFunction(() => new PrismaClient()).singleton(),
    repositories: asFunction(buildRepositories).scoped(),
    services: asFunction(buildServices).scoped(),
  });

  return container;
}

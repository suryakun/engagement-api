// BaseService to be extended by all services for Awilix DI
export class BaseService<TDeps = any> {
  protected deps: TDeps;
  constructor(deps: TDeps) {
    this.deps = deps;
  }
}

// BaseController to be extended by all controllers for Awilix DI
export class BaseController<TDeps = any> {
  protected deps: TDeps;
  constructor(deps: TDeps) {
    this.deps = deps;
  }
}

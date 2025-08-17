import { PrismaClient } from '@prisma/client';
import { OrgRepository } from '../repositories/org-repository.js';
import { EmployeeRepository } from '../repositories/employee-repository.js';
import { ResponseRepository } from '../repositories/response-repository.js';
import { AnalyticsService } from '../services/analytics-service.js';
import { ResponsesService } from '../services/responses-service.js';
import { OrgService } from '../services/org-service.js';

export class AppContainer {
  private prisma: PrismaClient;
  private _orgRepository?: OrgRepository;
  private _employeeRepository?: EmployeeRepository;
  private _responseRepository?: ResponseRepository;
  private _orgService?: OrgService;
  private _responsesService?: ResponsesService;
  private _analyticsService?: AnalyticsService;

  constructor() {
    this.prisma = new PrismaClient();
  }

  get orgRepository(): OrgRepository {
    if (!this._orgRepository) {
      this._orgRepository = new OrgRepository({ prisma: this.prisma });
    }
    return this._orgRepository;
  }

  get employeeRepository(): EmployeeRepository {
    if (!this._employeeRepository) {
      this._employeeRepository = new EmployeeRepository({ prisma: this.prisma });
    }
    return this._employeeRepository;
  }

  get responseRepository(): ResponseRepository {
    if (!this._responseRepository) {
      this._responseRepository = new ResponseRepository({ prisma: this.prisma });
    }
    return this._responseRepository;
  }

  get orgService(): OrgService {
    if (!this._orgService) {
      this._orgService = new OrgService({ orgRepository: this.orgRepository });
    }
    return this._orgService;
  }

  get responsesService(): ResponsesService {
    if (!this._responsesService) {
      this._responsesService = new ResponsesService({
        responseRepository: this.responseRepository,
        employeeRepository: this.employeeRepository,
        orgRepository: this.orgRepository
      });
    }
    return this._responsesService;
  }

  get analyticsService(): AnalyticsService {
    if (!this._analyticsService) {
      this._analyticsService = new AnalyticsService({
        responseRepository: this.responseRepository,
        orgService: this.orgService
      });
    }
    return this._analyticsService;
  }

  async cleanup() {
    await this.prisma.$disconnect();
  }
}

export function createAppContainer(): AppContainer {
  return new AppContainer();
}

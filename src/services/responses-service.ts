import { ResponseRepository } from '../repositories/response-repository.js';
import { EmployeeRepository } from '../repositories/employee-repository.js'; 
import { OrgRepository } from '../repositories/org-repository.js';
import { bucketAge, bucketTenure } from '../utils/temporal.js';

export class ResponsesService {
  private responseRepository: ResponseRepository;
  private employeeRepository: EmployeeRepository;
  private orgRepository: OrgRepository;

  constructor({ 
    responseRepository, 
    employeeRepository, 
    orgRepository 
  }: { 
    responseRepository: ResponseRepository;
    employeeRepository: EmployeeRepository;
    orgRepository: OrgRepository;
  }) {
    this.responseRepository = responseRepository;
    this.employeeRepository = employeeRepository;
    this.orgRepository = orgRepository;
  }

  async createResponse(input: any) {
    // 1) resolve employee version "as of"
    const ev = await this.employeeRepository.findEmployeeVersionAsOf(
      input.employeeId,
      input.responseTime
    );
    if (!ev) throw new Error('Employee version not found');

    // 2) resolve org version "as of"
    const ov = await this.orgRepository.findOrgVersionAsOf(
      input.orgUnitId,
      input.responseTime
    );
    if (!ov) throw new Error('Org unit version not found');

    // 3) compute lightweight snapshot
    const snap = {
      ageGroup: bucketAge(ev.ageYears),
      tenureBucket: bucketTenure(ev.tenureDays),
      grade: ev.grade,
      role: ev.role,
      performanceRating: ev.performanceRating,
    };
    // 4) persist fact (snapshot-aware)
    return this.responseRepository.createResponseFact({
      responseId: input.responseId,
      surveyId: input.surveyId,
      respondentEmployeeId: input.employeeId,
      responseTime: input.responseTime,
      employeeVersionId: ev.employeeVersionId,
      orgUnitVersionId: ov.orgUnitVersionId,
      answersJson: input.answers,
      snapshotJson: snap,
    });
  }
}

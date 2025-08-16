import { BaseService } from "./base.service";
import { bucketAge, bucketTenure } from "../domain/temporal";

export class ResponsesService extends BaseService<{
  responseRepo: any;
  employeeRepo: any;
  orgRepo: any;
}> {
  constructor(deps: { responseRepo: any; employeeRepo: any; orgRepo: any }) {
    super(deps);
  }

  async createResponse(input: any) {
    // 1) resolve employee version “as of”
    const ev = await this.deps.employeeRepo.findEmployeeVersionAsOf(
      input.employeeId,
      input.responseTime
    );
    // 2) resolve org version “as of”
    const ov = await this.deps.orgRepo.findOrgVersionAsOf(
      input.orgUnitId,
      input.responseTime
    );
    // 3) compute lightweight snapshot
    const snap = {
      ageGroup: bucketAge(ev.ageYears),
      tenureBucket: bucketTenure(ev.tenureDays),
      grade: ev.grade,
      role: ev.role,
      performanceRating: ev.performanceRating,
    };
    // 4) persist fact (snapshot-aware)
    return this.deps.responseRepo.createResponseFact({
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

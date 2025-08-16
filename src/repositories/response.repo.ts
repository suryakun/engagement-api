import { PrismaClient } from "@prisma/client";

export class ResponseRepository {
  constructor(private prisma: PrismaClient) {}

  createResponseFact(data: any) {
    return this.prisma.responseFact.create({ data });
  }

  countByOrgVersion(surveyId: string, orgVersionId: bigint) {
    return this.prisma.responseFact.count({
      where: { surveyId, orgUnitVersionId: orgVersionId },
    });
  }

  findAllBySurvey(surveyId: string) {
    return this.prisma.responseFact.findMany({ where: { surveyId } });
  }
}

import { OrgRepository } from '../repositories/org-repository.js';

export class OrgService {
  private orgRepository: OrgRepository;
  
  constructor({ orgRepository }: { orgRepository: OrgRepository }) {
    this.orgRepository = orgRepository;
  }

  async liftToCurrent(startVersionId: bigint) {
    const results = new Map<bigint, number>();
    const stack: Array<{ id: bigint; weight: number }> = [
      { id: startVersionId, weight: 1 },
    ];

    while (stack.length) {
      const { id, weight } = stack.pop()!;
      const outs = await this.orgRepository.getLineageFrom(id);
      if (!outs.length) {
        results.set(id, (results.get(id) ?? 0) + weight);
        continue;
      }
      const equal = 1 / outs.length;
      for (const e of outs) {
        const w = e.weight ?? equal;
        stack.push({ id: e.toOrgUnitVersionId, weight: weight * w });
      }
    }
    return [...results.entries()].map(([id, weight]) => ({ id, weight }));
  }
}

# Dashboard MVP - Snapshot-Aware Surveys

## The Problem

Survey responses in dynamic organizations face a challenge: employee and org structure data changes over time. When someone responds to a survey in March, but you analyze it in December, their role, manager, or even org unit might have changed. Traditional approaches either:

1. Show incorrect current data (employee moved teams)
2. Lose historical context (can't compare "apples to apples")

## Our Solution

**Snapshot-aware survey responses** that freeze employee and org attributes at response time, while maintaining lineage to current structure.

### Key Components

**1. Versioned Dimensions (SCD-2)**
- Employee versions track role/grade changes over time
- Org unit versions track structure changes (renames, splits, merges)
- Each survey response links to specific versions "as of" response time

**2. Org Lineage Tracking**
- Records how org units evolve (Sales → Growth → PerfMkt + DirectSales)
- Enables mapping old responses to current structure
- Supports weighted distribution for splits

**3. Dual Analytics Modes**
- **Historical**: Show data exactly as it was when responses came in
- **Current**: Map historical responses to today's org structure via lineage

## Example Scenario

```
Jan 2025: John (Sales Rep, Sales Org) rates engagement: 4/5
Jul 2025: Sales Org renamed to Growth Org
Aug 2025: Growth Org splits into PerfMkt + DirectSales (50/50)
Dec 2025: Analyzing January survey...
```

**Historical Mode**: John's response shows under "Sales Org" (preserves context)
**Current Mode**: John's response shows 50% under PerfMkt, 50% under DirectSales

## Impact of Organizational Changes

### How do we ensure data consistency when units are renamed or restructured?

Our solution uses **org lineage tracking** with explicit change records:

1. **Rename scenario**: Sales → Growth
   - Old version: `Sales` (valid until June 30)
   - New version: `Growth` (valid from July 1)
   - Lineage record: `Sales → Growth` (reason: rename, weight: 1.0)

2. **Split scenario**: Growth → PerfMkt + DirectSales
   - Parent: `Growth` (valid until July 31)
   - Children: `PerfMkt` and `DirectSales` (valid from August 1)
   - Lineage records: `Growth → PerfMkt` (weight: 0.5), `Growth → DirectSales` (weight: 0.5)

All changes are tracked with timestamps and reasons, ensuring complete audit trail.

### How do we handle historical attribution when units no longer exist?

**Preserve original context** while enabling current mapping:

- **Historical mode**: Shows data under original org names (preserves authenticity)
- **Current mode**: Maps defunct units to current successors via lineage traversal
- **Weighted distribution**: Splits are proportionally allocated (e.g., 50/50 for equal split)

Example: Survey responses from "Sales" in January still show under "Sales" in historical view, but contribute 50% to "PerfMkt" and 50% to "DirectSales" in current view.

### How do we handle filters expecting both past and current data?

**Smart filter mapping** handles this automatically:

1. **User selects "Sales Department"** in dashboard filter
2. **System identifies** all org versions related to "Sales":
   - Direct: `Sales` org (historical)
   - Successors: `Growth` → `PerfMkt` + `DirectSales` (via lineage)
3. **Query includes**:
   - Historical responses directly from "Sales" org
   - Current responses from successor orgs
   - Proportional allocation for split scenarios

**Implementation**: The analytics service traverses lineage in both directions (forwards and backwards) to capture complete data lineage when filtering.

## Data Integrity vs. Storage Tradeoffs

### Snapshotting vs. Historical Joins - What's the right approach?

We chose a **hybrid strategy** that balances performance and storage:

**What we snapshot:**
- Core demographics (age bucket, tenure bucket)
- Organizational context (role, grade, performance rating)
- Department/team assignments at response time

**What we don't snapshot:**
- Detailed personal info (full birthdate, exact hire date)
- Metadata that changes frequently (office location, phone)
- Large objects (profile photos, documents)

**Why this works:**
- Dashboard queries are fast (no JOINs needed for 90% of filters)
- Storage stays reasonable (5-10 JSON fields vs. hundreds of columns)
- Still have full historical data in dimension tables when needed for deep analysis

**Alternative approaches we considered:**
- **Full snapshot**: Store everything → Too much duplication, maintenance nightmare
- **No snapshot**: Always JOIN → Slow queries, complex temporal logic in every report
- **External snapshot tables**: Separate table per entity → Schema explosion, hard to maintain

## Cross-Team Collaboration
To be done, no idea yet

## Technical Challenges
To be done, no idea yet 

### Making it scalable across millions of records

**Compression strategies:**
1. **Categorical encoding**: Store "30-39" instead of exact age (reduces variety)
2. **JSON compression**: PostgreSQL JSONB compresses repeated keys/values automatically
3. **Null handling**: Don't store null/empty fields in snapshots

**Partitioning approach:**
- Partition ResponseFact by survey date (monthly/quarterly)
- Keep hot data (recent surveys) in memory
- Archive old snapshots to cheaper storage after 2+ years

**Indexing strategy:**
- Primary: (surveyId, responseTime) for time-based queries
- Secondary: (orgUnitVersionId) for org filtering
- JSONB indexes on frequently filtered snapshot fields

**Real-world numbers:**
- 1M employees × 4 surveys/year × 5 years = 20M response records
- ~200 bytes per snapshot × 20M = 4GB snapshot data
- Compare to: 20M × 50 JOINs × avg query = much slower

**When to reconsider:**
If you hit hundreds of attributes or need real-time updates to historical data, consider event sourcing or a data warehouse with proper temporal tables. But for most dashboard use cases, selective snapshotting wins on both performance and maintainability.

## Technical Implementation

**Stack**: Node.js + TypeScript + Express + Prisma + PostgreSQL
**Architecture**: Clean DI with Awilix (repositories → services → controllers)

**Core Models**:
- `EmployeeDim`: Employee versions with validity periods
- `OrgUnitDim`: Org versions with validity periods  
- `OrgLineage`: Tracks org evolution with weights
- `ResponseFact`: Survey responses with snapshot + version links

**Key Features**:
- Automatic dependency injection
- Request-scoped transactions
- Pre-computed analytics snapshots
- Lineage traversal for current mapping

## API Endpoints

```bash
# Submit survey response (creates snapshot)
POST /api/responses
{
  "responseId": "resp-001",
  "surveyId": "survey-2025-q1", 
  "employeeId": "E001",
  "orgUnitId": "O-SALES",
  "responseTime": "2025-03-15T10:00:00Z",
  "answers": { "engagement": 4 }
}

# Historical analytics
GET /api/analytics/historical?surveyId=X&orgVersionId=Y

# Current analytics (with lineage)
GET /api/analytics/current?surveyId=X&currentOrgVersionId=Z
```

## Running the Project

```bash
# Setup
npm install
npm run db:gen
npm run db:migrate
npm run db:seed

# Development
npm run dev

# Testing
# Use Bruno collection in /bruno folder
```

## Why This Approach Works

1. **Fast queries**: Pre-computed snapshots avoid complex JOINs
2. **Accurate history**: Responses linked to exact state when submitted
3. **Current relevance**: Lineage mapping keeps data actionable
4. **Audit trail**: Full change history preserved
5. **Scalable**: Works for complex org changes (mergers, splits, etc.)

This gives you both historical accuracy and current business value - the best of both worlds for dynamic organizations.

# Dashboard MVP API Tests

This Bruno collection tests the complete Snapshot-Aware Surveys MVP.

## Test Scenarios

### 1. **Create Response** 
Tests basic survey response creation with snapshot generation.

### 2. **Create Response After Rename**
Tests response creation after org rename to verify temporal versioning.

### 3. **Analytics Historical**
Tests historical mode analytics (responses filtered by exact org version).

### 4. **Analytics Current** 
Tests current mode analytics (responses mapped via lineage to current org structure).

### 5. **Analytics Split**
Tests org split scenario with weighted distribution.

### 6. **Error Cases**
Tests error handling for invalid inputs.

## Usage

1. **Start your server**: `npm run dev`
2. **Seed database**: `npm run db:seed`
3. **Run tests**: Open Bruno and run the collection

## Expected Flow

1. Historical responses in "Sales" org (before rename)
2. New responses in "Growth" org (after rename) 
3. Analytics shows:
   - Historical mode: counts by exact org version
   - Current mode: old responses mapped to current org structure via lineage

## Validation Points

- ✅ Snapshot creation (age buckets, tenure buckets)
- ✅ Temporal versioning (as-of response time)
- ✅ Org lineage traversal (rename/split scenarios)
- ✅ Error handling (invalid employees/orgs)

# Program Access Rules

## Overview

This document defines the complete business logic for validating user access to video programs. The system supports standalone programs, single-level combos (bundles/memberships), and multi-level nested combo hierarchies (up to 4+ levels deep).

**Key Principle**: Access is granted only when a user owns the parent program, the content structure is valid, all pending requirements are satisfied, expiry dates are not expired, AND content was not added after an expired ancestor's expiry date.

Implementation notes:

- Backend enforces these rules on video access (e.g., `/api/get-program-videos`).
- Frontend mirrors the logic for display/classification in `src/components/Reused/handlers/programProcessing/`.

---

## Validation Priority Order

Access validation runs in strict priority order:

```
┌─────────────────────────────────────────────────────────────┐
│ PRIORITY 0: Post-Expiry Content Lock                        │
│ Block content added after expired ancestor's expiry date    │
│ Missing addedAt = legacy content, allowed to proceed        │
└─────────────────────────────────────────────────────────────┘
                            ↓ (if passes)
┌─────────────────────────────────────────────────────────────┐
│ PRIORITY 1: Ownership & Structural Validation               │
│ User must own top-level parent + valid hierarchy chain      │
└─────────────────────────────────────────────────────────────┘
                            ↓ (if passes)
┌─────────────────────────────────────────────────────────────┐
│ PRIORITY 2: Pending Status Validation                       │
│ Check customExpiryDates for pending content activation      │
└─────────────────────────────────────────────────────────────┘
                            ↓ (if passes OR not pending)
┌─────────────────────────────────────────────────────────────┐
│ PRIORITY 3: Expiry Date Resolution                          │
│ Validate expiry dates (Lifetime/explicit/default/same)      │
└─────────────────────────────────────────────────────────────┘
                            ↓
                      ✅ GRANT ACCESS
```

---

## Core Concepts

### Program Types

- **Standalone Program**: Individual video program not nested within any bundle or membership
- **Bundle**: Collection of programs and/or other bundles
- **Membership**: Top-level subscription containing programs and bundles
- **Nested Hierarchy**: Bundles can contain other bundles, creating multi-level structures

### Expiry Date Types

Programs and nested content can have different expiry behaviors:

| Type                | Meaning                                                  |
| ------------------- | -------------------------------------------------------- |
| `"Lifetime Access"` | Never expires - user always has access                   |
| `"same"`            | Inherits expiry from parent (resolves up the chain)      |
| `"default"`         | Uses the program's default expiry date from its document |
| `YYYY-MM-DD`        | Specific date - access expires if date is in the past    |

### Availability Status

Content can be in one of two availability states:

- **Available**: Accessible immediately (subject to expiry date validation)
- **Pending**: Requires explicit activation via user's `customExpiryDates` entry

### User Data Structure

Users have two key fields for access control:

**`user.programs` record**: Keys are program IDs the user owns; values contain expiry and membership info

```
{
  "testmembership": {
    programId: "testmembership",
    expiryDate: "2025-12-31",
    isMembership: true
  }
}
```

**`customExpiryDates` object**: Overrides for pending or special-case content

```
{
  "thelibrary": "2025-11-15",      // Explicit activation date
  "sampleprogram": "default",     // Use program's default expiry
  "bonuscontent": "same"          // Inherit from parent
}
```

---

## Access Validation Rules

### Rule 0: Post-Expiry Content Lock (Priority 0 - Runs FIRST)

**Purpose**: Prevent expired users from accessing content added after their subscription ended.

**When It Applies**:

- User owns a parent (membership/bundle) that is expired
- Nested content has an `addedAt` timestamp

**Validation Logic**:

```
IF accessCeilingDate exists (an ancestor is expired) AND
   linkAddedAt exists (not legacy content) AND
   linkAddedAt > accessCeilingDate (content added after expiry)
THEN → Deny access (return Unavailable)
ELSE → Proceed to Rule 1 (Pending validation)
```

**Key Behaviors**:

1. **Ceiling Establishment**: When a parent combo is expired, its resolved expiry date becomes the "access ceiling" for ALL descendants
2. **Ceiling Propagation**: The ceiling cascades down through the entire hierarchy, even through lifetime bundles
3. **Legacy Content Assumption**: Missing `addedAt` = legacy content added before tracking began → allowed to proceed
4. **Explicit Blocks**: Content with `addedAt` > ceiling is immediately blocked, skipping Pending and Expiry checks

**Example Scenario**:

```
User owns: testmembership (expired 2020-01-15)
testmembership contains:
  - oldcourse (no addedAt) → ✅ Legacy, proceeds to Pending/Expiry checks
  - newcourse (addedAt: 2025-11-13) → ❌ BLOCKED (added after expiry)
  - testbundle (expiryDate: "same", no addedAt) → ✅ Legacy, proceeds
    - testbundle.programs[] → All checked against ceiling = 2020-01-15
```

**Critical**: This rule runs BEFORE Pending (Rule 3) and Expiry (Rule 4) validation.

---

### Rule 1: Ownership Requirement

**For Non-Combo Programs**: User must have `user.programs[programId]` with a valid (non-expired) expiry date.

**For Combo Hierarchies**: User must own the **top-level parent** via `user.programs[topParentId]` (the last item in the combo hierarchy).

Example: For `combo: "testbundle2,testmembership"`, user must own `testmembership`.

---

### Rule 2: Structural Validation

The requested program must exist in the EXACT location specified by the combo hierarchy:

1. **The target program MUST be found in the first combo (level 0) - the immediate parent**
2. Each nested combo must exist in its parent combo's `programs` array
3. The complete chain from immediate parent → grandparent → ... → top parent must be valid
4. **All hierarchy links are validated to ensure the exact path is correct**

**Example**: Requesting `samplecourse` with `combo: "testbundle2,testmembership"`

- `samplecourse` **MUST** exist in `testbundle2.programs[]` ← Required at level 0
- `testbundle2` must exist in `testmembership.programs[]` ← Parent chain validation

**Critical Rule**: The program must be in the **first combo specified**, not just anywhere in the hierarchy.

**Example of Invalid Request #1** (Wrong immediate parent):

```
Request: programId: "samplecourse", combo: "testbundle2,testmembership"
Reality: "samplecourse" exists in "testmembership.programs[]" but NOT in "testbundle2.programs[]"
Result: 403 Forbidden - Program not found in immediate parent "testbundle2"
```

**Example of Invalid Request #2** (Broken hierarchy chain):

```
Request: programId: "intro-course", combo: "wrongbundle,thelibrary,membership"
Reality: "intro-course" exists in "wrongbundle.programs[]" BUT "wrongbundle" not in "thelibrary.programs[]"
Result: 403 Forbidden - "wrongbundle" not found in parent combo "thelibrary"
```

If the program is not in the first combo OR any link in the chain is missing, access is **denied**.

---

### Rule 3: Pending Status Validation (Priority 2)

**Pending status is checked AFTER post-expiry content lock (Rule 0) but BEFORE expiry dates**. This is the second most restrictive check.

#### For Nested Combos in Hierarchy

The system checks each nested combo's availability status **within its parent's programs array**, traversing from top parent down to the immediate parent of the target.

**Process**:

1. Start at the top-level parent combo
2. Look at its `programs` array
3. Find the child combo entry
4. Check if that child combo has `availability: "Pending"`
5. If pending:

- Check if `customExpiryDates[childComboId]` exists and is valid (not expired)
- If missing or expired → **Deny access** (combo is locked)
- If valid → Continue to next level

6. Repeat for each level until reaching the target program's parent

**Critical Insight**: We check the nested combo's availability **as defined in the parent**, not the combo's own document availability. This allows parent-level control over nested content access.

#### For Target Program

After all parent combos pass pending validation, check the target program:

- If `availability: "Pending"`:
  - Check `customExpiryDates[programId]` exists and is valid
  - If missing or expired → **Deny access**
  - If valid → Skip expiry validation (pending takes priority)

#### Pending Status Takes Full Priority

When an item is pending, access is controlled by its custom date entry:

- If the custom date is valid (e.g., a future date or Lifetime Access), the item passes pending validation.
- If the custom date is expired or missing, access is denied at this step.

---

### Rule 4: Expiry Date Resolution (Priority 3)

**Only runs if content is NOT pending**.

Expiry dates are resolved based on their type:

#### Lifetime Access

Always valid - grants permanent access.

#### Explicit Date (YYYY-MM-DD)

Compare with today's date:

- If date is today or future → Valid
- If date is in the past → Invalid (access denied)

#### "default"

`"default"` never names a date directly. It means **defer to the next level down**, and
only a level that is _itself_ `"default"` continues the fall-through.

Set on a combo entry, the next level down is the program's own document:

1. Query the program's document for its `expiryDate` field
2. Use that date for validation
3. If no default exists or it's expired → Invalid

Set in `customExpiryDates`, the next level down is the **combo entry**, not the program
document — see Rule 5.

#### "same" (Inheritance Chain)

Resolve up the parent hierarchy:

1. Start at the target program with `expiryDate: "same"`
2. Look at immediate parent combo
3. If parent has `expiryDate: "same"` → Continue to grandparent
4. If parent has `expiryDate: "default"` → Fetch parent's program default
5. If parent has explicit date or "Lifetime Access" → Use that
6. If reached user's owned program → Use that program's expiry date
7. Continue recursion until a concrete date is found

**Example Chain**:

```
sampleprogram (same)
  → samplebundle (same)
    → thelibrary (same)
      → testmembership (user owns: "2025-12-31")
        = Final resolved date: "2025-12-31"
```

If any resolved date is expired → **Deny access**.

---

### Rule 5: Custom Expiry Dates Override

Entries in `customExpiryDates` take precedence for:

1. **Pending content activation** (required for pending items)
2. **Special expiry overrides** (optional, can override default behavior)

Custom dates can be any expiry type: `"same"`, `"default"`, `"YYYY-MM-DD"`, or `"Lifetime Access"`.

**When custom dates are used**:

- For pending combos: Custom date must exist and be valid
- For pending programs: Custom date must exist and be valid
- For available content: Custom dates are optional overrides

#### `"default"` inside `customExpiryDates` — the fall-through chain

A custom `"default"` resolves to **the combo entry's own `expiryDate`**, not straight to
the program's document. The document is only reached when the entry is _also_ `"default"`.
The full precedence, highest first:

| `customExpiryDates[programId]` | Combo entry `expiryDate` | Resolves to                             |
| ------------------------------ | ------------------------ | --------------------------------------- |
| a concrete date                | anything                 | the custom date                         |
| `"default"`                    | a concrete date          | the **combo entry's** date              |
| `"default"`                    | `"default"`              | the **program document's** `expiryDate` |
| absent, entry is Pending       | anything                 | Denied — pending needs a custom entry   |

**Worked example.** `programA`'s own document has `expiryDate: "2020-02-02"`.

- A bundle holds `programA` with entry `expiryDate: "default"` → resolves to `2020-02-02`.
- A bundle holds `programA` with entry `expiryDate: "2021-01-01"`, `availability: "Pending"`,
  and the user's `customExpiryDates.programA` is `"default"` → resolves to **`2021-01-01`**,
  the entry's date. It does _not_ jump to `2020-02-02`.
- Same link, but `customExpiryDates.programA` is a concrete date → that date wins.
- Same link, but the entry's `expiryDate` is `"default"` too → the chain falls all the way
  through to the program document's `2020-02-02`.

> This is the behavior `isExpiryValid` implements, and it is pinned by
> `tests/programProcessing/expiry.test.ts`. An earlier reading of this section took
> Rule 4's `"default"` to mean "always the program document", which would collapse the
> middle row of the table above. It does not.

---

## Real-World Examples

### Example 1: Simple Standalone Program

**Request**:

```
userId: "user123"
programId: "intro-course"
combo: (none)
```

**Validation**:

1. Check `user.programs["intro-course"]` exists ✓
2. Check expiry date: `"2025-12-31"` (not expired) ✓
3. **Result**: ✅ Access granted

---

### Example 2: Single-Level Bundle

**Structure**:

```
Sample Bundle (user owns, expires 2025-12-31)
  └── Intro Course (target, expiryDate: "same")
```

**Request**:

```
userId: "user123"
programId: "intro-course"
combo: "sample-bundle"
```

**Validation**:

1. User owns `sample-bundle` ✓
2. `intro-course` exists in `sample-bundle.programs[]` ✓
3. No pending checks needed (both available) ✓
4. Resolve expiry: `"same"` → inherits from bundle → `"2025-12-31"` ✓
5. **Result**: ✅ Access granted

---

### Example 3: The Library (Multi-Level with Pending Parent)

**Structure**:

```
Premium Membership (user owns, expires 2025-12-31)
  └── The Library (pending, expiryDate: "same")
        └── Sample Bundle (available, expiryDate: "same")
              └── Intro Course (target, expiryDate: "Lifetime Access")
```

**Request**:

```
userId: "user123"
programId: "intro-course"
combo: "sample-bundle,thelibrary,membership"
```

#### Scenario A: User WITHOUT Library Access

**User Data**:

```
programs: { "membership": { programId: "membership",expiryDate: "2025-12-31", isMembership: true } }
customExpiryDates: {}  // Empty - no library activation
```

**Validation**:

1. User owns `membership` ✓
2. Structure validation: All links in chain exist ✓
3. **Pending check**:
   - Check `membership.programs[]` → find `thelibrary` entry
   - `thelibrary` has `availability: "Pending"` ⚠️
   - Look for `customExpiryDates["thelibrary"]` → **Not found** ❌
4. **Result**: ❌ Access denied (library is locked)

#### Scenario B: User WITH Library Access (Valid Date)

**User Data**:

```
programs: { "membership": { programId: "membership",expiryDate: "2025-12-31", isMembership: true } }
customExpiryDates: { "thelibrary": "2025-11-15" }
```

**Validation**:

1. User owns `membership` ✓
2. Structure validation ✓
3. **Pending check**:
   - `thelibrary` is pending
   - `customExpiryDates["thelibrary"]` = `"2025-11-15"` ✓
   - Date is valid (not expired) ✓
4. Target program `intro-course` is available (not pending) ✓
5. Skip expiry check (library pending took priority) ✓
6. **Result**: ✅ Access granted

#### Scenario C: User WITH Library Access (But Sample Program Expired)

**User Data**:

```
programs: { "membership": { programId: "membership",expiryDate: "2025-12-31", isMembership: true } }
customExpiryDates: {
  "thelibrary": "2025-12-31",
  "sampleprogram": "2024-09-10"  // Expired!
}
```

**Request**:

```
userId: "user123"
programId: "sampleprogram"
combo: "samplebundle,thelibrary,membership"
```

**Validation**:

1. User owns `membership` ✓
2. Structure validation ✓
3. **Pending checks**:
   - `thelibrary` is pending in `membership.programs[]`
   - `customExpiryDates["thelibrary"]` exists ✓ (combo unlocked, continue)
   - `samplebundle` has `availability: "Available"` ✓ (no check needed)
4. **Target program pending check**:
   - `sampleprogram` has `availability: "Pending"`
   - `customExpiryDates["sampleprogram"]` = `"2024-09-10"`
   - Date is expired ❌
5. **Result**: ❌ Access denied (program activation expired)

---

### Example 4: Nested "same" Expiry Chain

**Structure**:

```
Premium Membership (user owns, expires 2025-12-31)
  └── The Library (available, expiryDate: "same")
        └── Legacy Bundle (available, expiryDate: "same")
              └── Old Program (target, expiryDate: "same")
```

**Request**:

```
userId: "user123"
programId: "old-program"
combo: "legacy-bundle,thelibrary,premium-membership"
```

**Validation**:

1. User owns `premium-membership` ✓
2. Structure validation ✓
3. No pending checks needed ✓
4. **Expiry resolution for "old-program"**:
   - `old-program` has `"same"` → check parent
   - `legacy-bundle` has `"same"` → check parent
   - `thelibrary` has `"same"` → check parent
   - User's `premium-membership` expires `"2025-12-31"` ✓
   - Final resolved date: `"2025-12-31"` (not expired) ✓
5. **Result**: ✅ Access granted

---

### Example 5: Multiple Pending Levels

**Structure**:

```
Membership (user owns, expires 2025-12-31)
  └── Library (pending, expiryDate: "same")
        └── Bonus Bundle (pending, expiryDate: "same")
              └── Special Video (target, available, expiryDate: "Lifetime Access")
```

**Request**:

```
userId: "user123"
programId: "special-video"
combo: "bonus-bundle,thelibrary,membership"
```

#### Scenario A: Only Library Activated

**User Data**:

```
customExpiryDates: { "thelibrary": "2025-11-15" }
```

**Validation**:

1. User owns `membership` ✓
2. Structure validation ✓
3. **Pending check - Level 1**:
   - Check `membership.programs[]` for `thelibrary`
   - `thelibrary` is pending
   - `customExpiryDates["thelibrary"]` = `"2025-11-15"` ✓
4. **Pending check - Level 2**:
   - Check `thelibrary.programs[]` for `bonus-bundle`
   - `bonus-bundle` is pending
   - `customExpiryDates["bonus-bundle"]` → **Not found** ❌
5. **Result**: ❌ Access denied (bonus bundle locked)

#### Scenario B: Both Activated

**User Data**:

```
customExpiryDates: {
  "thelibrary": "2025-11-15",
  "bonus-bundle": "2025-10-20"
}
```

**Validation**:

1. User owns `membership` ✓
2. Structure validation ✓
3. **Pending check - Level 1**: Library passed ✓
4. **Pending check - Level 2**: Bonus bundle passed ✓
5. Target `special-video` is available ✓
6. Expiry: `"Lifetime Access"` ✓
7. **Result**: ✅ Access granted

---

### Example 6: Pending Target with Available Parents

**Structure**:

```
Membership (user owns, expires 2025-12-31)
  └── Standard Bundle (available, expiryDate: "same")
        └── Early Access Video (target, pending, expiryDate: "2025-11-01")
```

**Request**:

```
userId: "user123"
programId: "early-access-video"
combo: "standard-bundle,membership"
```

#### Without Custom Activation

**User Data**:

```
customExpiryDates: {}
```

**Validation**:

1. User owns `membership` ✓
2. Structure validation ✓
3. No parent combos are pending ✓
4. **Target program check**:
   - `early-access-video` has `availability: "Pending"`
   - `customExpiryDates["early-access-video"]` → **Not found** ❌
5. **Result**: ❌ Access denied

#### With Custom Activation

**User Data**:

```
customExpiryDates: { "early-access-video": "2025-10-15" }
```

**Validation**:

1. User owns `membership` ✓
2. Structure validation ✓
3. No parent combos pending ✓
4. **Target program check**:
   - `early-access-video` is pending
   - `customExpiryDates["early-access-video"]` = `"2025-10-15"` ✓
   - Date is valid ✓
5. **Result**: ✅ Access granted (expiry validation skipped due to pending)

---

## Validation Process Flow

The system follows this exact sequence when validating access:

### Step 1: Ownership Check

- **Non-combo**: Does `user.programs[programId]` exist and is expiry valid?
- **Combo**: Does `user.programs[topParentId]` exist and is expiry valid?
- **Fail** → Return 402 Access Denied

### Step 2: Structural Validation

_Note_: References to `*.programs[]` in this section refer to the content hierarchy arrays defined on program documents (`allPrograms`), not the user's `user.programs` record.

- **Check level 0 (immediate parent) FIRST**:
  - Program MUST exist in `comboPrograms[0].programs[]`
  - If not found → Return 403 Forbidden
- **Validate complete hierarchy chain**:
  - Loop from level 0 to second-to-last level
  - For each level: Verify child combo exists in parent's `programs` array
  - This ensures the exact path specified is valid
- **Fail** → Return 403 Forbidden
  - If Program not found in immediate parent (level 0)
  - If any child combo missing from its parent's programs array

### Step 3: Pending Validation - Parent Combos

- Loop from top parent down to immediate parent
- For each level, find child combo in parent's `programs` array
- If child combo has `availability: "Pending"`:
  - Check `customExpiryDates[childComboId]` exists?
  - **Fail if missing** → Return 402 Access Denied (combo locked)
  - **Pass if exists** → Continue to next level (expiry checked on actual content, not combo)
- Continue to next level if passed

### Step 4: Pending Validation - Target Program

- If target program has `availability: "Pending"`:
  - Check `customExpiryDates[programId]` exists?
  - Check custom date is not expired?
  - **Fail** → Return 402 Access Denied
  - **Pass** → Skip to Step 6 (pending bypasses expiry)

### Step 5: Expiry Date Resolution

- Only runs if target is NOT pending
- Resolve based on expiry type:
  - `"Lifetime Access"` → Always valid
  - `YYYY-MM-DD` → Check not expired
  - `"default"` → Fetch program default, check not expired
  - `"same"` → Recursively resolve up parent chain
- **Fail** → Return 402 Access Denied

### Step 6: Return Program Data

- Fetch program videos
- Fetch user's notes and module completion status
- Return 200 OK with data

---

## Key Behavioral Rules

### 1. Combo Pending Requires Valid Custom Date

For pending combos, the system requires a **present and valid (non-expired)** custom date. If missing or expired, access is denied for the entire subtree.

**Why**: Parent availability gates all children. A parent marked pending without a valid activation must block nested content. Parent expiry state cascades and influences child inheritance (e.g., `same`).

### 2. Pending Determines Access Via Custom Date

If target content is pending, its custom date controls access. A valid custom date grants access; an expired or missing one denies access. Non-pending items follow standard expiry resolution.

### 3. Parent Locks Cascade to All Children

If any parent combo in the hierarchy is pending without a custom date entry, **all nested content is inaccessible**, regardless of:

- The target program's own availability
- The target program's expiry date
- Custom dates for the target program

**Why**: Parent-level control must override child-level access.

### 4. Nested Combo Availability is Checked in Parent Context

When checking if a nested combo is pending, the system looks at the combo's entry **within its parent's programs array**, not the combo's own document.

**Why**: A bundle might be generally available, but a parent can mark it as pending for specific access control.

### 5. "same" Expiry Resolves Only When Needed

The "same" inheritance chain is only resolved during expiry validation (Step 5). If pending status blocks access earlier, the chain is never evaluated.

**Why**: Performance optimization - avoid unnecessary recursive checks.

### 6. Custom Dates Can Use Any Expiry Type

Entries in `customExpiryDates` are not limited to explicit dates. They can be:

- `"2025-10-15"` - Explicit date
- `"Lifetime Access"` - Never expires
- `"same"` - Inherit from parent (resolved during expiry validation)
- `"default"` - Use program's default expiry

**Why**: Maximum flexibility for special cases and administrative overrides.

---

## Decision Matrix

| Condition                                     | Result                    |
| --------------------------------------------- | ------------------------- |
| User doesn't own parent                       | ❌ Deny (402)             |
| Target not in hierarchy                       | ❌ Deny (403)             |
| Parent combo pending, no/expired custom date  | ❌ Deny (402)             |
| Parent combo pending, valid custom date       | ✅ Continue to next check |
| Target program pending, no custom date        | ❌ Deny (402)             |
| Target program pending, expired custom date   | ❌ Deny (402)             |
| Target program pending, valid custom date     | ✅ Grant                  |
| Target program available, expired expiry date | ❌ Deny (402)             |
| Target program available, valid expiry date   | ✅ Grant                  |

---

## Testing Validation

To verify the system works correctly, test these scenarios:

### Essential Test Cases

1. **Non-combo program** - Basic ownership and expiry validation
2. **Single-level combo** - Parent-child relationship
3. **Pending parent, no custom** - Should deny access
4. **Pending parent, valid custom** - Should grant access
5. **Pending parent, expired custom** - Should deny access
6. **Multiple pending levels, partial custom** - Should deny if any missing
7. **Nested "same" chain** - Should resolve to top parent
8. **Mix of pending and expiry** - Pending should take priority

---

## Summary

**Access is granted when ALL of the following are true**:

1. ✅ User owns the top-level parent program
2. ✅ Target program exists in valid hierarchy structure
3. ✅ All pending parent combos have valid custom dates
4. ✅ Target program either:
   - Has valid custom date (if pending), OR
   - Has non-expired expiry date (if available)

**Access is denied if ANY of the following are true**:

1. ❌ User doesn't own parent program
2. ❌ Hierarchy structure is broken
3. ❌ Any parent combo is pending without valid custom date
4. ❌ Target is pending without valid custom date
5. ❌ Resolved expiry date is expired

---

**Document Version**: 3.0  
**Last Updated**: January 25, 2026  
**Status**: ✅ Implemented and Working

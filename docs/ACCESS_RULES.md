# Program access rules

This document describes how the portal decides what a member can open. It covers standalone programs, single-level combos (bundles and memberships) and multi-level nested combo hierarchies.

The engine keeps the words of the API it was written for. In the cinema built on it a **membership** is a pass, a **bundle** is a director, a series or a season, and a **program** is a film. [In the programme](#in-the-programme) shows each rule at work on the films.
Everything below is checked against the implementation; where the original backend and the client-side engine differ, the difference is spelled out in [Where the rules run](#where-the-rules-run).

**Key principle:** access is granted only when the member owns the top-level parent, the requested content sits where the hierarchy says it does, every pending requirement is satisfied, the resolved expiry date is not in the past, **and** the content was not added after an expired ancestor's expiry date.

## Where the rules run

| Concern                                                     | Where                                                                                                                            | Notes                                                                                                                                            |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Listing, locking and labelling programs (My films, Profile) | Client engine in `src/components/Reused/handlers/programProcessing/`                                                             | Entry points `processUserProgramsForAvailability` and `processUserProgramsForDisplay`                                                            |
| Serving a program's videos                                  | Originally the API (`GET /api/get-videos/:programId?combo=`) with HTTP `402` for denied/expired and `403` for a broken hierarchy | In this portfolio build the in-browser mock reuses the client engine for the same decision, so the grid and the watch page agree by construction |
| Notes limit                                                 | Client only, 20 notes **per module**                                                                                             | The API only capped note length at 500 characters                                                                                                |

Two behaviours of the original API are worth knowing because the mock mirrors them:

- A request **without** `?combo=` only checks direct ownership and expiry; the post-expiry lock needs the hierarchy, so it does not apply there.
- The API checked ownership and structure before the post-expiry lock. The client engine checks the lock first. The outcome is the same either way; only the order (and, on the API, whether you got `402` or `403`) differs.

## Validation priority order

```
Priority 0  Post-expiry content lock
            Block content added after an expired ancestor's expiry date.
            Missing addedAt = legacy content, allowed to proceed.
                     ↓
Priority 1  Ownership and structure
            Member must own the top-level parent, and the chain must be valid.
                     ↓
Priority 2  Pending status
            Pending content needs an entry in customExpiryDates.
                     ↓
Priority 3  Expiry resolution
            Lifetime / explicit date / "default" / "same" (inherited).
                     ↓
            Grant access
```

## Core concepts

### Program types

- **Standalone program** — a video program not nested in anything.
- **Bundle** — a collection of programs and/or other bundles.
- **Membership** — a top-level subscription containing programs and bundles.
- **Nested hierarchy** — bundles can contain bundles; the demo data goes four levels deep.

The type is derived from two flags on the program document: `isMembership` wins over `isBundle`; neither means a standalone program.

### Expiry date types

| Value               | Meaning                                                                                                         |
| ------------------- | --------------------------------------------------------------------------------------------------------------- |
| `"Lifetime Access"` | Never expires                                                                                                   |
| `"same"`            | Inherit from the parent (resolved up the chain). Only allowed on a link inside a combo, never on a direct grant |
| `"default"`         | Defer to the next level down (see Rule 4 and Rule 5)                                                            |
| `YYYY-MM-DD`        | Expires after that day. **The expiry day itself still grants access**                                           |

### Availability

Content is either **Available** (subject to expiry) or **Pending** (needs activation through `customExpiryDates`). Catalog entries can also be `Unavailable` (retired: dropped from the grid, though content granted through it survives), `Coming Soon` (shown, not openable) and `Now Playing` (a featured `Available`).

### Member data

```
programs: {
  "tier-3": { programId: "tier-3", expiryDate: "2027-12-31", isMembership: true }
}
customExpiryDates: {
  "library": "2027-06-30",   // explicit activation date
  "bonus":   "same",         // inherit from the parent
  "extra":   "default"       // fall through, see Rule 5
}
```

## Rules

### Rule 0 — post-expiry content lock (runs first)

Prevents an expired member from receiving content added after their subscription ended.

```
IF an ancestor is expired with a finite date (the "access ceiling")
AND the link carries addedAt
AND addedAt is after the ceiling
THEN deny (Unavailable)
ELSE continue
```

- The ceiling is the expired parent's **resolved** expiry date and cascades to every descendant, even through lifetime bundles.
- Missing `addedAt` means legacy content and is allowed through to the later checks.
- Same-day additions are **not** blocked (day granularity).
- Only a finite date can be a ceiling; `Lifetime Access`, `same` and `default` never create one.

Example: a membership expired on 2026-01-15 links `old-course` (no `addedAt`, legacy → continues), `new-course` (`addedAt: 2026-03-01` → blocked) and `bundle` (`same`, no `addedAt` → continues, and its children are checked against the same ceiling).

### Rule 1 — ownership

- **Standalone:** the member must hold `programs[programId]` with a valid expiry.
- **Combo hierarchy:** the member must hold the **top-level parent** (the last id in the combo chain).

In the client engine an expired direct grant is not removed: its content is still listed, marked expired and rendered locked. This is what lets Rule 0 hand out pre-expiry content.

### Rule 2 — structure

The requested program must be exactly where the combo chain says:

1. The target must be in the **first** combo's `programs` (the immediate parent).
2. Each combo must be in its parent's `programs`.
3. The chain runs from immediate parent up to the top parent.

A target that exists elsewhere in the hierarchy but not in the named immediate parent is denied. The API answered these with `403`; the client engine builds the chain itself (`isIncludedOnCombo`) so it cannot produce an invalid one.

### Rule 3 — pending status

Checked after Rule 0 and before expiry.

**Nested combos:** walking from the top parent down, each child combo's availability is read **from its parent's link**, not from the combo's own document. A `Pending` link needs `customExpiryDates[childId]` to exist and be valid; otherwise the whole subtree is locked.

**Target program:** if the target's link is `Pending`, `customExpiryDates[programId]` must exist and be valid. When it does, the custom entry decides access and ordinary expiry resolution is skipped.

Without an entry, a pending target resolves to `Unavailable` and expired.

### Rule 4 — expiry resolution

Only runs for content that is not pending.

- **Lifetime Access** — always valid.
- **Explicit date** — valid through the end of that day.
- **`"default"`** — never a date by itself; defer to the next level down. On a combo link that is the program document's own `expiryDate`. If nothing resolves, the content is treated as expired rather than granted.
- **`"same"`** — resolve upward: parent link → grandparent link → … → the member's own grant on the top parent. A `default` met on the way resolves against that program's document; an explicit date or Lifetime Access stops the walk.

### Rule 5 — `customExpiryDates`

Entries activate pending content and can override an expiry. They accept any expiry type. `"default"` inside `customExpiryDates` resolves to the **combo link's** expiry first, and only reaches the program document when the link is also `"default"`:

| `customExpiryDates[id]`  | Link `expiryDate` | Resolves to                         |
| ------------------------ | ----------------- | ----------------------------------- |
| concrete date / Lifetime | anything          | the custom value                    |
| `"default"`              | concrete date     | the link's date                     |
| `"default"`              | `"default"`       | the program document's `expiryDate` |
| absent, link is Pending  | anything          | denied                              |

This is the behaviour `isExpiryValid` implements and `tests/programProcessing/expiry.test.ts` pins.

## Worked examples

### Standalone

`programs["course"] = { expiryDate: "2027-12-31" }` → owned, not expired → **granted**.

### Single-level bundle

```
bundle (owned, expires 2027-12-31)
  └── course (link: same)
```

Owned, structure valid, nothing pending, `same` → 2027-12-31 → **granted**.

### Multi-level with a pending parent

```
membership (owned, expires 2027-12-31)
  └── library (link: Pending, same)
        └── bundle (link: Available, same)
              └── course (link: Lifetime Access)
```

- No `customExpiryDates["library"]` → library locked → **denied** for `course`.
- `customExpiryDates["library"] = "2027-06-30"` → library open; `course` is not pending; Lifetime → **granted**.
- Same, but the target itself is pending with an expired custom date → **denied**.

### Nested `same` chain

```
membership (owned, 2027-12-31)
  └── library (same)
        └── legacy-bundle (same)
              └── old-program (same)
```

`old-program` → `legacy-bundle` → `library` → membership's own grant → 2027-12-31 → **granted**.

### Post-expiry lock

```
bundle (owned, expired 2026-01-01)
  ├── kept   (Lifetime Access, addedAt 2025-10-01)  → granted (before the ceiling)
  └── locked (Lifetime Access, addedAt 2026-02-01)  → denied  (after the ceiling)
```

### Retired parent

A membership whose catalog entry is `Unavailable` disappears from the grid, but a member who holds it still sees the programs it grants, with the membership's expiry state applied.

## In the programme

What a guest holds (`SEED_GRANTS` in `src/mocks/seed.ts`) puts each rule on screen:

| Open this                   | And see                                                              | Because                                                                              |
| --------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Coffee Run                  | Four levels: Festival Pass → Hjalti Hjálmarsson → Solo shorts → film | `"same"` all the way down carries the pass's own date (Rule 4)                       |
| The first open movies       | A season that closes in six months, whatever your pass says          | Its link is `"default"`, so the season's own `expiryDate` decides (Rule 4)           |
| Sardinia                    | Three films that leave the festival in three months                  | An explicit date on the link stops the walk (Rule 4)                                 |
| Sintel                      | Yours to keep                                                        | `Lifetime Access` on the link from its director                                      |
| Sprite Fright               | Open, although its link is `Pending`                                 | `customExpiryDates` holds the visitor's confirmed seat (Rules 3 and 5)               |
| Glass Half                  | Ended                                                                | `"same"` as a ticket that ran out two months ago (Rule 4)                            |
| Hero                        | Kept, from that same ticket                                          | `Lifetime Access`, and it was there before the ticket ended (Rule 0 lets it through) |
| Two dimensions → Coffee Run | Not offered through the ticket                                       | It joined after the ticket ended (Rule 0). The Festival Pass still opens it          |
| Big Buck Bunny              | Yours to keep, inside a season that closes                           | It is also owned directly, and the better grant wins                                 |

## Decision matrix

| Condition                                                 | Result   |
| --------------------------------------------------------- | -------- |
| Content added after an expired ancestor's ceiling         | Deny     |
| Member does not own the top parent                        | Deny     |
| Target not in the named immediate parent, or chain broken | Deny     |
| Parent combo pending, no or expired custom date           | Deny     |
| Parent combo pending, valid custom date                   | Continue |
| Target pending, no or expired custom date                 | Deny     |
| Target pending, valid custom date                         | Grant    |
| Target available, resolved expiry in the past             | Deny     |
| Target available, resolved expiry valid                   | Grant    |

## Known limits

- The listing engine caps nesting at ten levels of combos; deeper links are silently ignored.
- `processUserProgramsForDisplay` (the Profile page tree) has no cycle guard, so a catalog where two bundles contain each other must never be authored. The demo seed is checked for this.

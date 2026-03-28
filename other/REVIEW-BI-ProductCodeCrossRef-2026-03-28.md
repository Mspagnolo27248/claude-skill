# Use Case Review Report

**Document reviewed**: `UC-BI-ProductCodeCrossRef-2026-03-28.md`
**Use case title**: Work with Product Code Cross Reference
**Review date**: 2026-03-28
**Reviewer**: Claude Code (usecase-reviewer skill)

---

## Findings

| # | Severity | Check ID | Section | Finding | Recommendation |
|---|----------|----------|---------|---------|----------------|
| 1 | ERROR | LEG-001 | Data Mappings — Screen 1 Filter Header | `F4 lookup` appears in 3 Data Mapping rows (Xref Set: "F4 lookup via GSTABL"; Product Code: "F4 lookup via LGSPROD"; Container Code: "F4 lookup via LGSCNTR1"). `F4` is an AS/400 function key term and must not appear outside the Notes section in a modernized use case. | Replace each instance of `F4 lookup via …` with a modern equivalent such as `picklist lookup via GSTABL`, `field-level search via LGSPROD`, and `field-level search via LGSCNTR1`. |
| 2 | WARNING | XREF-002 | Business Rules | `BV005` (Non-Create: Record Must Exist) is defined in the Business Rules table but is never explicitly cited by ID in any scenario step, pre-condition, or post-condition. The rule governs direct-access Change, Delete/Reactivate, and Display operations. | Add a `(BV005)` citation to the Screen 1 Happy Path or a new Alternative Path for the direct-access Record Not Found case (see finding #4). |
| 3 | WARNING | CLASS-003 | Business Rules — BV003 / BV004 | BV003 (Create Blocked: Active Record Exists) and BV004 (Create Blocked: Deleted Record Exists) both describe blocked Create operations with distinct error messages and, for BV004, a required follow-up action (reactivate first). Neither has a corresponding Alternative Path under Screen 1 or Screen 2. | Add two Alternative Paths to Screen 1 (or Screen 2): **Alt Path — Create Blocked: Active Record Exists** (error: "Record already exists") and **Alt Path — Create Blocked: Deleted Record Must Be Reactivated** (message: "Value Already Exists, And Is Marked As Deleted"; user directed to option 4). |
| 4 | WARNING | CLASS-003 | Business Rules — BV005 | BV005 describes the system returning "Record not found" and blocking the operation when a user attempts Change, Delete/Reactivate, or Display via direct access and no matching BBPRXR record exists. This is a blocked-operation branch with no corresponding Alternative Path. | Add Alternative Path to Screen 1: **Alt Path — Record Not Found on Direct Access** — Given: user enters key values directly in the filter header and selects a non-create operation; When: BBPRXR is queried; Then: no record found; the operation is blocked with error "Record not found" (BV005). |
| 5 | WARNING | CLASS-003 | Business Rules — BV006 | BV006 (Deleted Record Cannot Be Changed) describes the Change action being blocked when the selected record has BXDEL = 'D'. No Alternative Path for this scenario exists under Screen 2. | Add Alternative Path to Screen 2: **Alt Path — Change Blocked on Deleted Record** — Given: the detail form is opened with a deleted record (BXDEL = 'D'); Then: the system blocks the save and displays "Cannot Modify A Deleted Record" (BV006); only Display and Delete/Reactivate remain available. |
| 6 | WARNING | LOGIC-001 | Screen 1, Happy Path | BV003 and BV004 are cited as entry conditions in the Create sub-path ("And no record with those keys exists in BBPRXR (BV003, BV004)") but the Happy Path contains no handling — no blocking step, no error message, no branch reference — for when either rule fires. | After resolving finding #3, add an `And` clause in the Happy Path referencing the appropriate Alternative Path when the duplicate-record check fails, or add inline blocking steps. |
| 7 | WARNING | LOGIC-001 | Screen 2, Happy Path — Change | BV006 is cited in the Given clause ("an active record selected (BBPRXR.BXDEL ≠ 'D') (BV006)") but the scenario shows no handling for when BV006 is violated (a deleted record reaching the Change form). | After resolving finding #5, add an `And` clause or a path reference for the BV006 failure case. |
| 8 | WARNING | LOGIC-003 | Screen 3, Happy Path | Post-conditions list two distinct write outcomes: Delete (BXDEL = 'D') and Reactivate (BXDEL cleared to blank). Screen 3 is the Delete/Reactivate Confirmation screen, but only a Delete Happy Path is documented. The Reactivate confirmation flow is described from Screen 1's perspective (Alt Path 1B) but not from Screen 3's perspective. | Add a Reactivate Happy Path (or a clearly labelled Alternative Path) under Screen 3 documenting the confirm-and-reactivate flow: the screen opens showing the deleted record; the user confirms reactivation; BBPRXR.BXDEL is cleared to blank; the system returns to the list screen with confirmation. |
| 9 | INFO | STR-010 | Screen 2, Screen header note | `[FIGMA PENDING]` placeholder in the Screen 2 header note — wireframe names for the Cross-Reference Detail Form are not yet confirmed. | Update with the confirmed Figma screen name once wireframes are finalized. |
| 10 | INFO | STR-010 | Screen 3, Screen header note | `[FIGMA PENDING]` placeholder in the Screen 3 header note — wireframe names for the Delete/Reactivate Confirmation screen are not yet confirmed. | Update with the confirmed Figma screen name once wireframes are finalized. |
| 11 | INFO | STR-010 | Screen 3, Data Mappings — Record Summary | The Rules/Notes column for the Delete Flag row contains `[DB MAPPING TBD] — set to 'D' on delete confirmation; cleared to blank on reactivation`. The DB mapping column already contains `BBPRXR.BXDEL`; the `[DB MAPPING TBD]` prefix in the Rules/Notes column appears to be a leftover placeholder. | Remove the `[DB MAPPING TBD]` prefix. The Rules/Notes cell should read: "Set to 'D' on delete confirmation; cleared to blank on reactivation." |
| 12 | INFO | INT-002 | Integration Points (Internal) | `BBPRXY` is included in the first Integration Points row ("Product Cross-Reference (BBPRXR / BBPRXY)") but is never referenced in Pre-conditions, Post-conditions, scenario steps, or Data Mappings. | Confirm whether BBPRXY is a view or alias of BBPRXR used transparently at the program level. If so, add a parenthetical note (e.g., "BBPRXY is a logical file alias of BBPRXR; access is transparent to the use case"). If it is not in scope, remove it from the integration entry. |
| 13 | INFO | CLR-002 | Screen 1 Happy Path; Screen 3 Happy Path | Multiple Then/And scenario steps use passive voice with no identifiable actor: "deleted entries (BBPRXR.BXDEL = 'D') are excluded by default" (Screen 1), "BBPRXR.BXDEL is set to 'D'" (Screen 3), "the new record is written to BBPRXR" (Screen 2). | Rewrite passive clauses with an explicit actor: "the screen excludes deleted entries by default", "the system sets BBPRXR.BXDEL to 'D'", "the system writes the new record to BBPRXR". |

---

## Summary

| Category | ERROR | WARNING | INFO |
|----------|-------|---------|------|
| STRUCTURE | 0 | 0 | 2 |
| XREF | 0 | 1 | 0 |
| CLASS | 0 | 3 | 0 |
| DM | 0 | 0 | 1 |
| INT | 0 | 0 | 1 |
| LOGIC | 0 | 3 | 0 |
| CLARITY | 0 | 0 | 1 |
| LEGACY | 1 | 0 | 0 |
| **Total** | **1** | **7** | **5** |

**Review result**: NEEDS REVISION

> One ERROR (LEG-001): `F4 lookup` in Data Mappings must be replaced with modern lookup terminology before this document proceeds downstream.

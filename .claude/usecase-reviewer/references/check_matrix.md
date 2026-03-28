# Use Case Reviewer — Check Matrix

Full catalog of all check IDs used by the usecase-reviewer skill. Each entry includes the
check ID, category, severity, what triggers the check, and decision criteria to avoid false positives.

---

## STRUCTURE — Section Completeness

| Check ID | Severity | Triggers When | Decision Criteria |
|----------|----------|---------------|-------------------|
| STR-001 | ERROR | User Story is absent or does not follow "As a … I want … so that …" format | The three-part structure (role / action / outcome) must all be present. A vague single sentence like "This use case covers…" is not a User Story. |
| STR-002 | WARNING | Pre-conditions section is absent or has no bullet points | An empty heading or a heading with only a placeholder counts as absent. |
| STR-003 | WARNING | Post-conditions section is absent or has no bullet points | Same as STR-002. |
| STR-004 | ERROR | No screen headings found under "UI Screens & Acceptance Criteria" | The section heading itself must exist AND contain at least one Screen subsection. |
| STR-005 | WARNING | Business Rules table is absent | A table with a single "None" row is acceptable and does not trigger this check. |
| STR-006 | WARNING | Integration Points (Internal) table is absent | Required even if the only entry is "None". |
| STR-007 | INFO | Integration Points (External) table is absent | Optional; flag for completeness but do not block. |
| STR-008 | ERROR | Data Mappings section is absent | No Data Mappings section at all. |
| STR-009 | INFO | Notes section is absent | Absence is acceptable but worth flagging. |
| STR-010 | INFO | `[TBD]`, `[FIGMA PENDING]`, or `[DB MAPPING TBD]` placeholder found | List each occurrence with its location. `[FIGMA PENDING]` in a screen header is intentional per the brd-to-usecase spec — label it INFO and note wireframe confirmation is pending, do not escalate to WARNING or ERROR. |

---

## XREF — Rule Cross-Reference Integrity

| Check ID | Severity | Triggers When | Decision Criteria |
|----------|----------|---------------|-------------------|
| XREF-001 | ERROR | A rule ID like `(BV003)` or `(BC002)` is cited in any scenario step, pre-condition, or post-condition but that ID does not appear as a row in the Business Rules table | Match case-insensitively. `BV003` and `bv003` are the same ID. |
| XREF-002 | WARNING | A rule ID is defined as a row in the Business Rules table but is never cited anywhere in the document body | A rule can be legitimately defined and described only in prose without a parenthetical ID cite. Phrase the finding as "defined but never explicitly cross-referenced by ID" — not as a missing rule. Do not escalate to ERROR. |
| XREF-003 | WARNING | A rule ID is formatted incorrectly: e.g., `V007` (missing B prefix), `BC` with no number, or a bare number like `(7)` | Report the malformed ID and suggest the correct format. |

---

## CLASS — Classification Violations

Enforces the three-destination rule: primitive constraint → Data Mappings | cross-entity rule →
Business Rules | workflow branch → Alternative Path. Each validation belongs in exactly one place.

| Check ID | Severity | Triggers When | Decision Criteria |
|----------|----------|---------------|-------------------|
| CLASS-001 | ERROR | An Alternative Path scenario describes a field-level error where the user stays on the same form with only an error message — no navigation, no blocked operation on a record, no mode switch, no different screen | Heuristic: the "Then" clause contains only an error message or field highlight AND the screen does not change. Legitimate Alternative Paths involve: blocked operations (delete blocked by history), different screens (reactivation flow), mode switches (Inquiry vs. Maintenance), or a second meaningfully different success path. |
| CLASS-002 | ERROR | The same rule or constraint appears in both the Business Rules table AND a Data Mappings Rules/Notes cell for the same field | Scan both sections for the same field name. If the Business Rule description and the Data Mapping note describe the same constraint (e.g., both say "Company must exist in BICONT"), that is a duplicate. |
| CLASS-003 | WARNING | A workflow branch — blocked operation, mode switch, different screen outcome, or reactivation path — is described only in the Business Rules table description or a Data Mapping note, with no corresponding Alternative Path | Look for blocking language ("blocked", "not permitted", "cannot", "error: record not found") in Business Rules descriptions or Data Mapping notes that implies the user's flow diverges, without a matching Alternative Path. |
| CLASS-004 | WARNING | A primitive constraint (allowed value set, numeric range, Y/N flag, required/optional field) is written as an Alternative Path scenario when there is no workflow divergence | Distinguish from CLASS-001: CLASS-001 is an outright misclassification; CLASS-004 is a softer case where the author may have intended a workflow branch but the described scenario is actually just a field constraint. |

**CLASS-001 examples:**

Bad (should NOT be Alternative Paths — trigger CLASS-001 or CLASS-004):
- "Alternative Path: Invalid Country Code entered" — field format constraint
- "Alternative Path: Y/N flag must be Y or N" — primitive allowed-value constraint
- "Alternative Path: Free days cannot exceed 99" — numeric range constraint
- "Alternative Path: Required field left blank" — required field constraint

Good (legitimate Alternative Paths — do not trigger):
- "Alternative Path: Delete blocked by open orders" — blocked operation, true divergence
- "Alternative Path: Reactivate soft-deleted record" — different outcome
- "Alternative Path: Inquiry mode — read-only access" — mode switch, different available actions
- "Alternative Path: Prepayment invoice (invoice number starts with 9)" — different data path

---

## DM — Data Mapping Gaps

| Check ID | Severity | Triggers When | Decision Criteria |
|----------|----------|---------------|-------------------|
| DM-001 | WARNING | A `TABLE.FIELD` written in the Post-conditions section (e.g., "BBPRXR.BXDEL set to 'D'") has no corresponding row in any Data Mapping table | Match by field name. Schema-qualified names (`QS36F.GGLMAST`) — match the table+field portion. |
| DM-002 | INFO | A `TABLE.FIELD` cited inside a Happy Path or Alternative Path scenario step has no Data Mapping entry | Lower severity because scenario steps can reference fields in context without requiring a full Data Mapping entry. Flag but do not block. |
| DM-003 | WARNING | A screen is named under "UI Screens & Acceptance Criteria" but has no corresponding Data Mappings subsection | Every screen that has components should have at least one Data Mapping table. |
| DM-004 | INFO | A Data Mappings subsection references a screen name that does not appear in the UI Screens & Acceptance Criteria section | May indicate a renamed screen or an orphaned mapping from a deleted screen. |
| DM-005 | INFO | `[DB MAPPING TBD]` found in a Data Mapping row's DB Mapping column | List each: field name, screen, component. This is an expected placeholder when the source BRD did not specify the field — do not escalate. |

---

## INT — Integration Point Gaps

| Check ID | Severity | Triggers When | Decision Criteria |
|----------|----------|---------------|-------------------|
| INT-001 | WARNING | A DB table name appears in Pre-conditions, Post-conditions, or scenario steps but is absent from the Integration Points (Internal) table | Match case-insensitively. For schema-qualified names like `QS36F.GGLMAST`, match the table portion (`GGLMAST`) against the Integration Points table. Common lookup-only tables (like GSTABL used for dropdown validation) should still appear in Integration Points even if only read. |
| INT-002 | INFO | A DB table listed in Integration Points (Internal) is never mentioned anywhere else in the document | May be a forward reference for a future integration or a table that was removed from scope. Flag for author review but do not block. |

---

## LOGIC — Logic Conflicts

| Check ID | Severity | Triggers When | Decision Criteria |
|----------|----------|---------------|-------------------|
| LOGIC-001 | WARNING | A BV or BC rule is cited in a Happy Path scenario step but the Happy Path shows no handling for when that rule fails — no blocking step, no error, no branch to an Alternative Path | A cited rule that only describes the validation passing (the happy case) is incomplete. The happy path should either show the rule being satisfied or reference an Alternative Path for the failure case. |
| LOGIC-002 | WARNING | Post-conditions describe a field write with a specific value (e.g., "BXDEL set to 'D'") but that field has no Data Mapping entry and no Business Rule describes how it is set | Every field written in Post-conditions should be traceable to either a Data Mapping (shows where it lives) and/or a Business Rule (shows the logic). |
| LOGIC-003 | WARNING | Post-conditions list conditional outcomes for two or more distinct operations or modes (e.g., "Create: X; Change: Y; Delete: Z") but the UI Screens section has only a single Happy Path scenario that combines all operations without distinguishing between them | Each meaningfully different outcome in Post-conditions should correspond to either a distinct Happy Path scenario or a clearly differentiated section within the Happy Path. |
| LOGIC-004 | WARNING | A BV rule (blocking validation) is defined in the Business Rules table, but the Happy Path for the screen most directly affected by that validation does not cite the rule ID and does not describe what happens when the validation is triggered | Infer the relevant screen by matching field names in the rule description against the screen's Data Mapping fields. Only flag this if a clear match exists — do not guess if no match is apparent. |

---

## CLARITY — Scenario Readability

These checks apply only to Given/When/Then/And scenario steps, not to Notes, Data Mapping
rows, Business Rule descriptions, or Integration Point entries.

| Check ID | Severity | Triggers When | Decision Criteria |
|----------|----------|---------------|-------------------|
| CLR-001 | WARNING | A scenario step contains "should" in assertive language ("the system should validate…", "the user should see…") | "Should" implies possibility, not assertion. Replace with active Given/When/Then language. Exception: "should" inside a quoted error message string is acceptable. |
| CLR-002 | INFO | A scenario step uses passive voice with no identifiable actor ("the record is saved", "the grid is refreshed") | Flag for style improvement. Suggest identifying the actor: "the system saves the record", "the screen refreshes the grid". |
| CLR-003 | INFO | The User Story role is "User" with no functional or domain qualifier anywhere in the document | If the module name (e.g., "Billing"), document title, or surrounding context makes the user role clear, suppress this check. Only flag if the role is genuinely ambiguous. |
| CLR-004 | WARNING | A Happy Path scenario contains only a single step (no Given + When + Then structure) | A single-step scenario provides no testable acceptance criteria. It should be expanded into at least a Given/When/Then sequence. |
| CLR-005 | INFO | An Alternative Path is named after an error message text rather than a workflow outcome (e.g., "Alternative Path 2A: Error Message Displays" or "Alternative Path 3B: Validation Failed") | Names should describe the workflow outcome: "Alternative Path 2A: Record Not Found" or "Alternative Path 3B: Duplicate Record Blocked". |

---

## LEGACY — Legacy Terminology

| Check ID | Severity | Triggers When | Decision Criteria |
|----------|----------|---------------|-------------------|
| LEG-001 | ERROR | Any of the following terms appear outside a quoted error message string or the Notes section: `F3`, `F4`, `F5`, `F6`, `F10`, `F12`, `subfile`, `green screen`, `RPG`, `RPGLE`, `CL program`, `iSeries`, `AS/400`, or option codes used as UI action verbs (e.g., "enter option 1", "select option 2") | The Notes section may retain legacy context where useful. Quoted error messages (e.g., `"F3=Exit"` inside backticks or quotes) are acceptable. DB flag comparisons like `BXDEL = 'D'` are NOT legacy terms — do not trigger. |
| LEG-002 | WARNING | A legacy program name is used as a behavioral agent in a scenario step outside Notes or a bracketed context note (e.g., "BB935 validates the record" in a Then clause) | Program names in Notes ("Screen 2 is implemented by program BB935") or in parenthetical notes ("…called via BB935 with parameters: …") are acceptable and should NOT trigger this check. Only flag when the program name is the subject of a scenario verb. |
| LEG-003 | WARNING | An option number is used as the sole action mechanism in a scenario step without its functional name present alongside it (e.g., "the user enters option 4") | If the option number is accompanied by its functional name in the same phrase — e.g., "option 4 (Delete/Reactivate)" or "selects Delete/Reactivate (option 4)" — suppress this check. The functional name is present and sufficient. |

---

## Severity Quick Reference

| Severity | Count threshold for review result impact |
|----------|------------------------------------------|
| ERROR | Any ERROR → Review result = NEEDS REVISION |
| WARNING | Zero ERRORs, one or more WARNINGs → Review result = APPROVED WITH NOTES |
| INFO | Zero ERRORs, zero WARNINGs, any INFOs → Review result = APPROVED WITH NOTES |
| (none) | Zero of all → Review result = APPROVED |

> Note: INFOs alone produce APPROVED WITH NOTES (not APPROVED) because they represent open
> placeholders or style gaps that the author should be aware of, even if they don't block progress.

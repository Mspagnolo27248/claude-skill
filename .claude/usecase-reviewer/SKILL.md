---
name: usecase-reviewer
description: >
  Reviews a completed Gherkin-style use case document against quality and consistency rules and
  produces a structured review report with severity-tagged findings. Use this skill whenever the
  user wants to review, QA, validate, check, or audit a use case document. Triggers on phrases
  like "review my use case", "check the use case", "QA the use case", "validate UC-",
  "review [filename].md", "audit use case", or "does the use case make sense". Works on any
  use case regardless of origin (brd-to-usecase output, manual authoring, or revised document).
---

# Use Case Reviewer Skill

Reads a completed Gherkin-style use case document and performs a systematic quality review across
8 check categories. Produces a structured review report with severity-tagged findings and
actionable recommendations.

## Output Format

See `assets/review_report_template.md` for the blank report template. The report has three parts:

1. **Header block** — document name, title, review date
2. **Findings table** — every finding with severity, check ID, section, description, and recommendation;
   sorted ERROR → WARNING → INFO, then by document order within each tier
3. **Summary scorecard** — per-category counts and an overall review result

### Review Results

| Result | Criteria |
|--------|----------|
| `NEEDS REVISION` | One or more ERROR findings |
| `APPROVED WITH NOTES` | Zero ERRORs; one or more WARNINGs or INFOs |
| `APPROVED` | Zero ERRORs and zero WARNINGs |

### Severity Levels

| Severity | Meaning |
|----------|---------|
| ERROR | Structural break, missing required content, or logic conflict — document should not proceed downstream without a fix |
| WARNING | Quality gap — should be resolved before handing off to developers or QA |
| INFO | Placeholder, minor style issue, or orphaned entry — flag for author awareness but does not block |

---

## Step-by-Step Workflow

### Step 1: Ingest the Use Case

**If the input is a file path**, use the Read tool directly — PDF and Markdown are both natively
supported. Do not ask the user to copy-paste content.

**If content is pasted inline**, use it as-is.

After reading, build an internal inventory before running any checks:

- **Sections present** — list all top-level and second-level headings
- **Rule IDs cited** — all occurrences of `(BV###)` or `(BC###)` anywhere in the document body
  (scenarios, pre/post-conditions, data mappings, notes)
- **Rule IDs defined** — all rule IDs in the Business Rules table rows
- **DB table names** — all uppercase identifiers that match table name patterns
  (e.g., `BBPRXR`, `GSPROD`, `QS36F.GGLMAST`) anywhere in the document
- **DB tables in Integration Points** — table names from the Integration Points (Internal) table
- **Screens named in UI Screens** — section headings under "UI Screens & Acceptance Criteria"
- **Screens with Data Mappings** — subsection headings under "Data Mappings for Components"
- **Placeholders** — all `[TBD]`, `[FIGMA PENDING]`, `[DB MAPPING TBD]` occurrences (with location)

This inventory is used as a fast lookup throughout the checks. Do not re-scan the full document
for each step — use the inventory.

---

### Step 2: Structural Completeness Check (Category: STRUCTURE)

Check that all required sections exist and contain content.

| Check ID | Condition | Severity |
|----------|-----------|----------|
| STR-001 | User Story is missing or does not follow "As a … I want … so that …" | ERROR |
| STR-002 | Pre-conditions section is absent or empty | WARNING |
| STR-003 | Post-conditions section is absent or empty | WARNING |
| STR-004 | No screens found under UI Screens & Acceptance Criteria | ERROR |
| STR-005 | Business Rules table is absent (a table with a "None" row is acceptable) | WARNING |
| STR-006 | Integration Points (Internal) table is absent | WARNING |
| STR-007 | Integration Points (External) table is absent | INFO |
| STR-008 | Data Mappings section is absent | ERROR |
| STR-009 | Notes section is absent | INFO |
| STR-010 | One or more `[TBD]` / `[FIGMA PENDING]` / `[DB MAPPING TBD]` placeholders found — list each with its location | INFO |

> Note on STR-010: `[FIGMA PENDING]` in a screen header is an intentional placeholder per the
> brd-to-usecase spec. Label it INFO and note that Figma wireframe confirmation is pending.

---

### Step 3: Rule Cross-Reference Integrity Check (Category: XREF)

Using the two rule ID lists from the inventory:

| Check ID | Condition | Severity |
|----------|-----------|----------|
| XREF-001 | A rule ID is cited in a scenario, pre-condition, or post-condition but is not defined in the Business Rules table | ERROR |
| XREF-002 | A rule ID is defined in the Business Rules table but is never cited anywhere in the document | WARNING |
| XREF-003 | A rule ID is formatted inconsistently — e.g., `V007` instead of `BV007`, or a bare number `(7)` | WARNING |

> Note on XREF-002: A rule can legitimately be defined but described only in prose without a
> parenthetical ID cite. Flag it as WARNING, not ERROR, and phrase the finding as "defined in
> Business Rules but never explicitly cross-referenced by ID."

---

### Step 4: Classification Violation Check (Category: CLASS)

This check enforces the three-destination rule: every validation belongs in exactly one place.

| Destination | What belongs there |
|-------------|--------------------|
| Data Mappings → Rules/Notes | Primitive field constraints: allowed values (Y/N), max length, numeric range, required/optional, default value — anything that does not involve a DB lookup or branch the workflow |
| Business Rules table | Cross-entity rules: DB lookups, formulas, rules that govern how two or more fields/tables relate |
| Alternative Paths | Workflow branches only: blocked operation, different screen outcome, mode switch, reactivation flow, a second meaningfully different happy path |

| Check ID | Condition | Severity |
|----------|-----------|----------|
| CLASS-001 | An Alternative Path describes a field-level error where the user stays on the same form and only an error message is shown — no navigation, no state change to another entity, no branch to a different screen | ERROR |
| CLASS-002 | The same rule or constraint appears in both the Business Rules table AND a Data Mappings Rules/Notes cell for the same field | ERROR |
| CLASS-003 | A workflow branch (blocked operation, mode switch, different outcome screen) is described only in the Business Rules description or a Data Mapping note, with no corresponding Alternative Path | WARNING |
| CLASS-004 | A primitive constraint (value set, numeric range, Y/N flag) is written as an Alternative Path scenario when it is a field constraint with no workflow divergence | WARNING |

**Heuristic for CLASS-001:** An Alternative Path is a field-level violation if:
- The scenario's "Then" clause contains only an error message or field highlight, AND
- The screen does not change (user stays on the same form), AND
- There is no navigation to a different screen, no blocked operation on a record, no mode switch

**Examples of legitimate Alternative Paths (not CLASS-001):**
- Blocked deletion due to history → blocked operation, true divergence
- Reactivate a deleted record → different outcome
- Inquiry mode → different available actions, globally protected fields
- Prepayment path with different field behavior → alternate data path

**Examples of CLASS-001 violations:**
- "Alternative Path: Invalid Country Code" → field constraint; move to Data Mappings Rules/Notes
- "Alternative Path: Y/N flag must be Y or N" → primitive constraint
- "Alternative Path: Free days cannot exceed 99" → numeric range constraint

---

### Step 5: Data Mapping Gap Check (Category: DM)

| Check ID | Condition | Severity |
|----------|-----------|----------|
| DM-001 | A `TABLE.FIELD` cited in the Post-conditions write list has no entry in any Data Mapping table | WARNING |
| DM-002 | A `TABLE.FIELD` cited in a Happy Path or Alternative Path scenario step has no Data Mapping entry | INFO |
| DM-003 | A screen is named under UI Screens & Acceptance Criteria but has no corresponding Data Mappings subsection | WARNING |
| DM-004 | A Data Mappings subsection exists for a screen not named under UI Screens & Acceptance Criteria | INFO |
| DM-005 | `[DB MAPPING TBD]` appears in a Data Mapping row — list each field name and screen | INFO |

---

### Step 6: Integration Point Gap Check (Category: INT)

Match DB table names from the inventory against the Integration Points (Internal) table.
Use case-insensitive matching; for schema-qualified names (e.g., `QS36F.GGLMAST`), match the
table portion only (`GGLMAST`).

| Check ID | Condition | Severity |
|----------|-----------|----------|
| INT-001 | A DB table name appears in Pre-conditions, Post-conditions, or scenario steps but is absent from the Integration Points (Internal) table | WARNING |
| INT-002 | A DB table appears in Integration Points (Internal) but is never mentioned in the document body (orphaned integration entry) | INFO |

---

### Step 7: Logic Conflict Check (Category: LOGIC)

| Check ID | Condition | Severity |
|----------|-----------|----------|
| LOGIC-001 | A BV or BC rule is cited in a Happy Path scenario step, but the scenario does not show what happens when the rule fails — no error handling, no blocking step, no branch | WARNING |
| LOGIC-002 | Post-conditions describe a field write (`TABLE.FIELD = value`) but that field has no Data Mapping entry and no Business Rule covers how it is derived or validated | WARNING |
| LOGIC-003 | Post-conditions describe conditional outcomes for two or more operations/modes, but the UI Screens section has only one Happy Path that covers all cases without distinguishing between them | WARNING |
| LOGIC-004 | A BV rule (blocking validation) is defined in the Business Rules table, but the Happy Path for the screen most likely affected by that rule does not cite it by ID and does not describe the blocked state | WARNING |

> For LOGIC-004: infer which screen is affected by matching field names in the rule description
> against the screen's Data Mappings. If no clear match can be made, omit the finding rather than
> guess incorrectly.

---

### Step 8: Clarity Check (Category: CLARITY)

Apply these checks only to content in scenario steps (Given/When/Then/And lines), not to Notes,
Data Mappings, or Business Rule descriptions.

| Check ID | Condition | Severity |
|----------|-----------|----------|
| CLR-001 | A scenario step uses "should" ("the system should validate…") instead of assertive Given/When/Then language | WARNING |
| CLR-002 | A scenario step uses passive voice with no clear actor ("the record is saved" with no subject) | INFO |
| CLR-003 | The User Story role is unqualified — "User" with no functional or domain qualifier anywhere in the document to clarify what type of user | INFO |
| CLR-004 | A Happy Path contains only a single step rather than a structured Given/When/Then/And sequence | WARNING |
| CLR-005 | An Alternative Path name describes an error message text rather than a workflow outcome (e.g., "Alternative Path 2A: Error Message Displays") | INFO |

> CLR-003 note: If the module name, document title, or Post-conditions establish clear domain context
> (e.g., "Billing User" is implied by the Billing module), suppress or downgrade to INFO.

---

### Step 9: Legacy Terminology Check (Category: LEGACY)

Check for AS/400 / iSeries terminology that should not appear in the modernized use case.

| Check ID | Condition | Severity |
|----------|-----------|----------|
| LEG-001 | Any of the following terms appear outside a quoted error message string or the Notes section: `F3`, `F4`, `F5`, `F6`, `F10`, `F12`, `subfile`, `green screen`, `RPG`, `RPGLE`, `CL program`, `iSeries`, `AS/400`, or a bare option code used as a UI action verb (e.g., "enter option 1", "select option 4") | ERROR |
| LEG-002 | A legacy program name is used as a behavioral agent outside of Notes or bracketed context notes (e.g., "BB935 validates the record" in a scenario step) | WARNING |
| LEG-003 | An option number is used as the action mechanism in a scenario step without its functional name alongside it (e.g., "the user enters option 4" rather than "the user selects Delete/Reactivate") | WARNING |

**False positives to suppress:**

- Program names like `BB935` or `BB9354` cited as context in parenthetical notes or screen header
  notes (e.g., "implemented by program BB935") → acceptable, do not trigger LEG-002
- Flag value comparisons like `BBPRXR.BXDEL = 'D'` in scenario prose → this is a DB field
  comparison, not a legacy option code; do not trigger LEG-001
- Option numbers accompanied by their functional name in the same phrase (e.g., "option 4
  (Delete/Reactivate)") → suppress LEG-003; the functional name is present

---

### Step 10: Assemble and Output the Report

1. Fill in `assets/review_report_template.md`:
   - Header block: extract document filename, H1 title, today's date
   - Findings table: all findings from Steps 2–9, sorted ERROR → WARNING → INFO, then by
     document order within each tier
   - Summary scorecard: count findings per category per severity; compute totals
   - Review result: NEEDS REVISION / APPROVED WITH NOTES / APPROVED per the rules above

2. Output the complete report as Markdown in the conversation.

3. Ask the user: "Would you like me to save this review report? Suggested filename:
   `REVIEW-[ModuleCode]-[FeatureName]-[YYYY-MM-DD].md` in the `outputs/` folder."
   If yes, save to `outputs/` using the Write tool.

4. If there are ERROR or WARNING findings, ask: "Would you like me to apply the recommended
   fixes directly to the use case document?"

---

## Common False Positives to Suppress

| Scenario | Do NOT trigger |
|----------|---------------|
| `BB935`, `BB9354`, or similar program names in Notes or screen header bracketed notes | LEG-002 |
| `[FIGMA PENDING]` in a screen header | STR-010 ERROR — downgrade to INFO or note as intentional |
| `BBPRXR.BXDEL = 'D'` or similar flag value comparisons in scenario prose | LEG-001 |
| Option number with functional name in same parenthetical, e.g., "option 4 (Delete/Reactivate)" | LEG-003 |
| A Business Rule defined but described by prose in scenarios without a parenthetical ID cite | XREF-002 should be WARNING, not ERROR |
| A screen note that says "[DB MAPPING TBD]" when the BRD did not specify the field | DM-005 INFO — expected placeholder, not an error |

---

## Reference Files

- `assets/review_report_template.md` — Blank report template; read before generating any output
- `references/check_matrix.md` — Full catalog of all check IDs with decision rules; consult to
  ensure no check category is missed
- `.claude/brd-to-usecase/references/legacy_term_glossary.md` — Canonical legacy term → modern
  mapping; use for LEG-001 checks without duplicating the list here

---
name: brd-to-usecase
description: >
  Converts legacy Business Requirements Documents (BRDs) into Gherkin-style Use Case Stories
  in the project's standard format. Use this skill whenever the user wants to generate, draft,
  or refine use case stories from BRDs, requirements documents, functional specs, or any
  legacy system documentation. Also triggers when the user mentions "use case", "user story",
  "Gherkin", "BRD conversion", or asks to "write up" a feature from requirements. Handles
  stripping AS/400 / legacy UI context while preserving all database field references (table
  names, field names, formulas). Optionally incorporates Figma wireframe context to describe
  new UI screens.
---

# BRD → Gherkin Use Case Story Skill

Converts legacy system BRDs into standardized Gherkin-style Use Case Stories. Preserves all
database field mappings and business rules while replacing legacy UI terminology with
modern, UI-agnostic language (or Figma-informed screen descriptions when wireframes are provided).

## Output Format

See `assets/usecase_template.md` for the canonical template. Key sections:

1. **User Story** — "As a [role], I want to [action] so that [outcome]"
2. **Pre-conditions** — System state and data prerequisites (include DB table references)
3. **Post-conditions** — Resulting state after success (include DB field writes)
4. **UI Screens & Acceptance Criteria** — One section per logical screen, each with:
   - Screen name (use Figma screen name if available, otherwise derive functionally)
   - Components (reference Data Mappings section)
   - Happy Path scenario(s) in Given/When/Then/And format
   - Alternative Path scenarios (named with letter suffix: 1A, 1B, 2A…) — **workflow branches only** (see classification guide below)
5. **Business Rules** — Table with columns: Rule ID | Name | Description
   - Rule IDs use prefix BV (validation) or BC (calculation/computation)
6. **Integration Points (Internal)** — Table: Integration | Description | Direction
7. **Integration Points (External)** — Table (or "None" row)
8. **Data Mappings** — Per-screen, per-component tables: UI Field Name | DB Mapping | Rules/Notes
9. **Notes** — Edge cases, clarifications, constraints not captured above

### Validation Classification Guide

Every validation in the BRD must go into **exactly one** of the three destinations below. Do not duplicate a validation across destinations.

| Validation Type | Where it goes | Examples |
|-----------------|---------------|---------|
| **Primitive field constraint** — a single field has an allowed format, value set, or numeric limit that does not involve a database lookup or branch the workflow | **Data Mappings → Rules/Notes column** | Y/N flag, max length, numeric range (≤ 99), required/optional, default value |
| **Cross-entity business rule** — requires a database lookup, a formula, or governs how two or more fields/tables relate | **Business Rules table** (BV### or BC###) | Foreign key existence check, FOB must be O/D/T and is validated on save, calculated field formula |
| **Workflow branch** — the user ends up on a meaningfully different path, screen, or outcome that developers and QA need to trace separately | **Alternative Path scenario** | Delete blocked by history, mode switch (Entry vs Update), blocked save that returns to a different screen, reactivation flow |

**Rule of thumb**: If the error just redisplays the same form with a highlighted field, it is NOT a workflow branch — put the constraint in Data Mappings or Business Rules. Only use an Alternative Path when the flow itself diverges (different screen, different action, blocked operation, or a second distinct happy path).

## Step-by-Step Workflow

### Step 1: Ingest and Parse the BRD

**If the BRD is a PDF file path**, use the Read tool on the path directly — PDF reading is natively supported and returns the full text content page by page. Do not ask the user to convert or copy-paste the content; just read the file.

**If the BRD is a `.md`, `.txt`, or other text file**, use the Read tool on the path directly.

**If the BRD content is pasted inline**, use it as-is.

After ingesting, identify:
- The **business process** being described (ignore the legacy system name/platform)
- **Roles** involved (map legacy role names to modern equivalents if needed)
- **Data entities and tables** referenced — preserve ALL table names and field names exactly
  (e.g., `GCRIEGG.ATCUST`, `ARCUST`, `ARDETL.ADAMT`) — these are the integration anchor points
- **Business rules** embedded in the text (validations, calculations, conditionals)
- **Screens or workflow steps** described — even if described as green-screen panels or RPG
  subfiles, extract the logical flow (entry point → main grid → detail → form → confirmation)

> **Legacy stripping rule**: Remove any reference to AS/400, iSeries, RPG, subfiles, F-keys,
> option codes, green-screen layout, or legacy UI idioms. Replace with neutral UI language:
> "screen", "form", "grid", "dropdown", "button", "toggle", "field". Do NOT remove table/field names.
>
> **Mode terminology**: Replace all references to legacy "Maintenance mode (MNT)" and "Inquiry mode (INQ)"
> with permission/access language. Examples:
> - "logged in with Billing module access in Maintenance mode (MNT)" → "has edit access to the Billing module"
> - "Inquiry mode (INQ) restricts" → "Read-only access restricts"
> - Use "edit access" / "write access" for MNT, and "read-only access" / "view-only access" for INQ.
> Never output "MNT", "INQ", "Maintenance mode", or "Inquiry mode" in the use case.

### Step 2: User Interface Assumptions

When the BRD references a legacy UI element, map it to a modern equivalent.   
Use the `references/legacy_term_glossary.md` as a guide for consistent mapping.
If Figma wireframes are provided, use the screen names and component labels from Figma directly. If not, derive functional screen names based on the described workflow (e.g., "Customer Payment Entry Screen", "Invoice Detail View", "Payment Confirmation Dialog").

### Step 3: Build the Use Case Structure

Work through each section in order. Follow these rules per section:

**User Story**
- Derive the role from the BRD (e.g., "Accounting User", "Cash Receipts Clerk")
- The "want" clause describes the task, not the legacy screen
- The "so that" clause states the business value

**Pre-conditions**
- Include all table/record existence checks mentioned in the BRD
- Include permission/access requirements
- Retain exact table names (e.g., `GCRIEGG`, `ARCUST`)

**Post-conditions**
- List exactly which fields are written and to which table
- Include calculated fields and their derivation if written at save time
- Include any UI state changes (grid refresh, totals update)

**Screens & Acceptance Criteria**
- Order screens by workflow sequence
- For each screen: list Components first (referencing Data Mappings section), then scenarios
- Happy Path = the primary success flow (one scenario per screen, or two if entry type varies significantly — e.g., misc cash vs customer payment)
- Alternative Paths = **workflow branches only** — named Screen#Letter (1A, 1B, 2A…). Use the Validation Classification Guide to decide what belongs here. Do NOT write an Alternative Path for every field validation; that produces noise and makes the document hard to read.
  - Good Alternative Paths: blocked deletion, reactivation flow, mode switch (Entry vs Update), a second meaningfully different happy path
  - Bad Alternative Paths: "Invalid Country Code", "Export flag must be Y/N", "Free days > 99" — these are field constraints, not workflow branches
- Each scenario uses strict Given/When/Then/And — no "should", no passive voice
- Reference validation rule IDs inline: `(BV007)`, `(BC002)` etc.

**Business Rules**
- Extract every conditional, validation, and formula from the BRD
- Assign IDs: BV### for validations, BC### for calculations
- Keep descriptions precise and field-name-accurate

**Data Mappings**
- One table per component per screen
- Three columns: **UI Field Name** | **DB Mapping** | **Rules/Notes**
  - UI Field Name = what the user sees (or what will be shown on Figma screen)
  - DB Mapping = exact table.field, or `Calculated: <formula>`
  - Rules/Notes = primitive field constraints that do not warrant a Business Rule or Alternative Path: allowed values (e.g., `Y / N / blank`), default value (e.g., `default 'O'`), required vs optional, max/min, read-only flag, format. Leave blank if no constraint applies.
- Cross-entity validations (foreign key lookups, cross-field rules) belong in the Business Rules table, not in Rules/Notes.

### Step 4: Figma Gap Analysis (if Figma is provided)

After drafting the use case, do a quick gap check:
- Are there Figma UI elements with no DB mapping? → Flag in Notes
- Are there DB fields with no corresponding Figma component? → Flag in Notes
- Are there new UI interactions (modals, toasts, multi-step wizards) in Figma not present in the BRD? → Add as new Alternative Paths or new Screens

### Step 5: Output

Write the complete use case in Markdown following the template in `assets/usecase_template.md`.

If working in a project with a `docs/` folder, ask the user where to save the file.
Suggested filename pattern: `UC-[ModuleCode]-[FeatureName]-[YYYY-MM-DD].md`
Example: `UC-AR-CashReceiptsIndividualEntry-2025-04-01.md`

---

## Handling Figma Integration (Detail)

Figma context can arrive in several forms. Handle each:

| Figma Input Type | How to Handle |
|------------------|---------------|
| User pastes Figma share URL | Note the URL in the use case header; ask user to describe or screenshot key frames since direct Figma API access requires a plugin |
| User pastes a screenshot or image of wireframe | Read component labels, field names, and screen flow from the image; use those names directly |
| User describes the wireframe verbally | Use the verbal description to confirm or override BRD-derived screen names |
| No Figma provided | Use functional screen names; add `[FIGMA PENDING]` placeholders |

When Figma shows a **new UI pattern** not present in the legacy BRD (e.g., a modal dialog, a
step-by-step wizard, a toast notification, a side panel), add it as a new screen or component
even if the BRD described a simpler legacy flow. The new UI IS the spec; legacy UI is reference only.

---

## Common Pitfalls to Avoid

- **Don't invent table/field names** — if the BRD doesn't specify, write `[DB MAPPING TBD]`
- **Don't describe legacy UI** — no mention of F3/F12 keys, option 1/2/3, subfile paging, or legacy modes (MNT/INQ)
- **Don't collapse screens** — if the BRD describes two logical views (a grid and a form), keep them as separate screens even if legacy system showed them on one panel
- **Don't write an Alternative Path for every field validation** — field-level constraints (Y/N flags, numeric ranges, allowed value sets) belong in the Data Mappings Rules/Notes column or the Business Rules table, not as scenario paths. A bloated Alternative Path list obscures the actual workflow branches.
- **Don't duplicate validations** — each validation appears in exactly one place: Data Mappings Rules/Notes (primitive constraint), Business Rules table (cross-entity or formula), or Alternative Path (workflow branch). Never put the same rule in two places.
- **Don't skip the Data Mappings Rules/Notes column** — even a simple "Y / N / blank, default N" note on a flag field is valuable; it removes the temptation to write a pointless Alternative Path for it later
- **Don't skip the Data Mappings** — even if the BRD is sparse, derive what you can and flag the rest as TBD

---

## Reference Files

- `assets/usecase_template.md` — Blank template matching the target format
- `references/legacy_term_glossary.md` — Common AS/400 / legacy term → modern equivalent mapping
- `assets/usecase_example.md` — Canonical example of a completed use case; match this depth, style, and formatting exactly

Read `assets/usecase_template.md` before generating any output to ensure section order and formatting match exactly.

Read `assets/usecase_example.md` to calibrate depth and style, then write the complete use case.
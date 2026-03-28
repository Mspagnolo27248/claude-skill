---
name: usecase-to-sequence
description: >
  Converts a completed use case document (Gherkin-style .md file or pasted content) into a
  Mermaid sequence diagram showing the interaction between User, Front End, and Backend API.
  Use this skill whenever the user wants to generate, draft, or visualize the API flow for
  a use case, or asks for a "sequence diagram", "REST flow", "API diagram", or "Mermaid
  diagram" from a use case. Handles Add/Create, Update/Change, and Delete (including soft
  delete and reactivate) as separate labeled sections. Derives REST endpoint paths from the
  entity name in the use case. Uses REST best practices for HTTP verbs and status codes.
---

# Use Case → Mermaid Sequence Diagram Skill

Converts a Gherkin-style use case document into a Mermaid sequence diagram showing three
actors: `User`, `Front End`, and `Backend API`. Covers happy path flows for Add, Update,
and Delete as separate color-coded sections. Follows REST best practices throughout.

## Output Format

See `assets/sequence_example.md` for the canonical example. Key conventions:

- **Exactly three lanes, always in this order**: `User`, `Front End`, `Backend API` — no exceptions
- Sections separated by `rect rgb(...)` blocks — one per operation
- HTTP method + endpoint on every Backend API request arrow
- HTTP status code on every Backend API response arrow
- `Note over` used sparingly — **5 notes maximum per diagram**; only for: BV/BC rule IDs that directly gate a flow step, non-obvious inline lookups, soft-delete behavior clarification
- REST endpoint paths derived from the entity name (see Step 2)
- Inline lookups (auto-populating description fields during form fill) shown as separate GET request/response pairs

### Three-Lane Rule — Critical

**Never add participants beyond `User`, `FE as Front End`, and `API as Backend API`.**

This is the most important constraint in the skill. Do not create participants for:
- Individual screens or UI steps (Screen 1, S2, Detail Form, etc.)
- Database tables (ARCUST, SHIPTO, GSTABL, etc.)
- Sub-programs or called programs (BI907AC, BB935, etc.)

**How to represent what happens inside the API:**
- DB lookups, table validations, and sub-program calls happen inside the `Backend API` lane — they are implementation details, not sequence participants
- Use the arrow label to convey which endpoint is hit: `FE->>API: GET /ship-tos/{id} (200 OK)`
- Use a `Note over API:` (within the 5-note budget) only when the internal behavior is non-obvious and a developer MUST know it — e.g., soft-delete flag behavior or a chained write to a history table

**How to represent multi-screen flows:**
- Screen transitions are user-visible navigation — show them as `FE-->>User:` arrows describing what the user sees, not as new participant lanes
- Example: instead of `S2->>S3: Navigate to Product Assignment`, write `FE-->>User: Navigate to Product Assignment screen`

## REST Conventions Reference

| Operation | HTTP Verb | Path | Success Response |
|-----------|-----------|------|-----------------|
| Load list screen | GET | /resources | 200 OK |
| Inline lookup during form fill | GET | /resources/lookup?param=value | 200 OK |
| Create | POST | /resources | 201 Created |
| Load record for edit | GET | /resources/{id} | 200 OK |
| Full update | PUT | /resources/{id} | 200 OK |
| Soft delete | DELETE | /resources/{id} | 200 OK + updated state body |
| Hard delete | DELETE | /resources/{id} | 204 No Content |
| Domain action (e.g., reactivate) | POST | /resources/{id}/reactivate | 200 OK |

## Step-by-Step Workflow

### Step 1: Ingest the Use Case

**If a file path is provided**, use the Read tool to load the file directly.

**If content is pasted inline**, use it as-is.

After ingesting, extract the following. Note anything not determinable as `[TBD]`:

- **Entity/resource name** — the primary data object (e.g., "Product Code Cross Reference")
- **Module code** — the module prefix used in the filename (e.g., "BI" from `UC-BI-...`)
- **Operations present** — which of Add/Create, Update/Change, Delete are in the use case
- **Soft delete indicator** — is delete a flag flip (e.g., BXDEL = 'D')? Record the field name.
- **Reactivate flow** — is reactivation described as an Alternative Path? If yes, add a fourth section.
- **Inline lookups** — lookups that auto-populate description fields during form fill. List each as: trigger field → source table → display field. These become real GET calls in the diagram.
- **Flow-gating business rules** — BV/BC rule IDs that block a save or branch the flow (not primitive field constraints). These are candidates for `Note over` placement.

### Step 2: Derive the REST Endpoint Base Path

Apply this algorithm to the entity name:

1. Split into words: `"Product Code Cross Reference"` → `["Product", "Code", "Cross", "Reference"]`
2. Lowercase all: → `["product", "code", "cross", "reference"]`
3. Join with hyphens: → `"product-code-cross-reference"`
4. Pluralize the last word: → `"product-code-cross-references"`
5. Base path: `/product-code-cross-references`

**Compound keys**: When the record requires multiple fields to address it (e.g., company + xref set + product xref code), express the key as path segments for the distinguishing fields: `/{xrefSet}/{productXrefCode}`. Exclude session-scoped fields (like a company number that is always the user's active company) — pass those as query parameters instead (`?company=10`).

If the key structure is ambiguous, state the assumed path in the output Notes and flag it `[API KEY STRUCTURE TBD]`.

### Step 3: Identify Diagram Sections

Generate only the sections that exist in the use case:

| Section | Color | Include when... |
|---------|-------|----------------|
| **Add** | `rgb(200, 230, 200)` light green | Create/Add operation is present |
| **Update** | `rgb(200, 215, 240)` light blue | Change/Update/Edit operation is present |
| **Delete** | `rgb(245, 215, 200)` light orange | Delete operation is present |
| **Reactivate** | `rgb(235, 220, 250)` light purple | Reactivate alternative path is present |

### Step 4: Build Each Section

Trace the happy path only. Use these patterns:

#### Add Section

```
User->>FE: Navigate to [Entity] List
FE->>API: GET /resources?[scope params] (200 OK)
API-->>FE: Active records
FE-->>User: Display list screen
User->>FE: Click Add; enter [key fields]
[Note if BV rule gates the form opening — e.g., duplicate check]
FE->>API: GET /resources/exists?[key params] (200 OK)
API-->>FE: { exists: false }
FE-->>User: Open detail form (key fields pre-populated and read-only)
[For each inline lookup, in sequence:]
User->>FE: Enter [trigger field]
FE->>API: GET /[lookup-resource]/lookup?[params] (200 OK)
API-->>FE: { [descriptionField]: "value" }
FE-->>User: Display [description] alongside [trigger field]
[End lookups]
User->>FE: Complete remaining fields; click Save
FE->>API: POST /resources (201 Created)
API-->>FE: Created record
FE-->>User: Confirm "[Record] has been created"; refresh list
```

#### Update Section

```
User->>FE: Navigate to [Entity] List
FE->>API: GET /resources?[scope params] (200 OK)
API-->>FE: Active records
FE-->>User: Display list screen
User->>FE: Click Change on active record
[Note if BV rule gates the edit — e.g., cannot change deleted record]
FE->>API: GET /resources/{id} (200 OK)
API-->>FE: Full record data
FE-->>User: Open detail form (keys read-only; editable fields active)
[For each inline lookup triggered by field change:]
User->>FE: Change [trigger field]
FE->>API: GET /[lookup-resource]/lookup?[params] (200 OK)
API-->>FE: { [descriptionField]: "value" }
FE-->>User: Update [description] display
[End lookups]
User->>FE: Click Save
FE->>API: PUT /resources/{id} (200 OK)
API-->>FE: Updated record
FE-->>User: Confirm "[Record] has been changed"; refresh list
```

#### Delete Section — Soft Delete

```
User->>FE: Click Delete on active record
FE-->>User: Show confirmation dialog with record summary
User->>FE: Confirm deletion
FE->>API: DELETE /resources/{id} (200 OK)
Note over API: Soft delete — [FIELDNAME] set to '[VALUE]'; record retained in table
API-->>FE: Updated record state { ..., [field]: "[value]" }
FE-->>User: Confirm "[Record] has been deleted"; remove from active list
```

#### Delete Section — Hard Delete

Same pattern, but:
- Response: `204 No Content`
- No `Note over API` needed

#### Reactivate Section

```
User->>FE: Toggle filter to include deleted records
FE->>API: GET /resources?[scope]&includeDeleted=true (200 OK)
API-->>FE: Records including soft-deleted entries
FE-->>User: Display list with deleted records visually distinguished
User->>FE: Click Reactivate on deleted record
FE-->>User: Show reactivation confirmation dialog with record summary
User->>FE: Confirm reactivation
FE->>API: POST /resources/{id}/reactivate (200 OK)
API-->>FE: Reactivated record { ..., [field]: "" }
FE-->>User: Confirm "[Record] has been reactivated"; refresh list
```

### Step 5: Assemble the Full Diagram

Wrap all sections in a single `sequenceDiagram` block. Structure:

```mermaid
sequenceDiagram
    actor User
    participant FE as Front End
    participant API as Backend API
    %% These are the ONLY three participants. Do not add more.

    rect rgb(200, 230, 200)
        Note over User,API: Add — Happy Path
        [Add steps...]
    end

    rect rgb(200, 215, 240)
        Note over User,API: Update — Happy Path
        [Update steps...]
    end

    rect rgb(245, 215, 200)
        Note over User,API: Delete — Happy Path
        [Delete steps...]
    end

    rect rgb(235, 220, 250)
        Note over User,API: Reactivate — Happy Path
        [Reactivate steps...]
    end
```

The section-heading `Note over User,API:` lines count toward the 5-note limit. Budget remaining notes for the highest-value rule IDs or the soft-delete clarification.

If you have identified more than 5 worthy notes, keep only those a developer or QA engineer could not infer from the arrow labels alone. Drop obvious ones first.

### Step 6: Output

Write the Mermaid diagram in a Markdown code fence (` ```mermaid `).

Precede with a summary header:

```markdown
# Sequence Diagram — [Entity Name]

> Operations: [comma-separated list]
> Endpoint base: /[plural-entity]
> Soft delete: [Yes — FIELDNAME set to 'VALUE'; record retained / No — hard delete / N/A]
```

Follow the diagram with a **Notes** section covering:
- How the endpoint base path was derived
- Composite key structure assumptions (which fields are path segments vs. query params)
- Any inline lookup endpoints flagged `[API PATH TBD]`
- Whether the existence pre-check on Add is a UX optimization (backend still enforces on POST)
- Inquiry/display mode handling (not a separate section; GETs in Add/Update cover it)

Suggest the output filename: `SEQ-[ModuleCode]-[FeatureName]-[YYYY-MM-DD].md`

Ask the user where to save the file if the project has an `outputs/` folder.

---

## Mermaid Label Syntax Rules

These constraints apply to every arrow label, `Note over` text, and participant alias in the diagram:

- **No `\n` in labels** — Mermaid treats `\n` as a literal newline, which breaks the parser. If a label is long, shorten it rather than line-breaking it.
- **No semicolons in labels** — Mermaid treats `;` as a statement terminator inside arrow labels and `Note over` text. Replace all `;` separators with `,` or rewrite the label to avoid them.
- **No parentheses in participant aliases** — `participant FOO as Bar (FOO)` can confuse the Mermaid parser; use `participant FOO as FOO` or a plain descriptive name without parentheses.
- **Keep labels concise** — Arrow labels should describe the action in ≤10 words. If you need more detail, add a `Note over` (within the 5-note budget) or omit secondary details entirely.

---

## Handling Special Cases

### Operations Not Present in the Use Case

Only generate sections for operations explicitly described. Do not invent sections. If only Add is present, produce a single `rect` block.

### Inquiry / Display-Only Mode

Do not add a separate section. Note in the output Notes section that Display flows are covered by the GET calls within Add and Update, and that the front end disables write actions when launched in read-only mode.

### Multiple Inline Lookups in One Form

Show each as its own GET pair in sequence, ordered by the form's field order. Label each with a brief `Note over FE,API:` only if the endpoint path alone does not make the purpose obvious.

### Lookup Endpoints Not Specified in the Use Case

When a use case names a source table (e.g., GSPROD) but gives no REST path, derive a candidate path following the same algorithm (`/products/lookup?...`) and flag it `[API PATH TBD]` in the output Notes. Do not omit the step from the diagram.

### Composite Keys

Use the minimal set of fields needed to uniquely address a record, excluding session-scoped fields. When in doubt, document the assumption in Notes and flag it `[API KEY STRUCTURE TBD]`.

---

## Reference Files

- `assets/sequence_example.md` — Canonical example of a completed sequence diagram for "Work with Product Code Cross Reference". Match this depth, REST naming style, and note density exactly.

Read `assets/sequence_example.md` before generating any diagram to calibrate style and note density.

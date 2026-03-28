# Use Case Review Report

**Document reviewed**: [filename or "Pasted content"]
**Use case title**: [H1 title extracted from document]
**Review date**: [YYYY-MM-DD]
**Reviewer**: Claude Code (usecase-reviewer skill)

---

## Findings

<!-- Sort order: ERROR first, then WARNING, then INFO. Within each severity tier, preserve document order. -->
<!-- If there are no findings at all, replace this table with: "No findings. See summary below." -->

| # | Severity | Check ID | Section | Finding | Recommendation |
|---|----------|----------|---------|---------|----------------|
| 1 | ERROR | XREF-001 | Screen 2, Happy Path | Rule `(BV008)` is cited but `BV008` is not defined in the Business Rules table. | Add a `BV008` row to the Business Rules table defining the validation described here, or replace `(BV008)` with the correct existing rule ID. |
| 2 | WARNING | CLASS-001 | Screen 3, Alternative Path 3A | "Alternative Path 3A: Invalid Quantity" describes a required-field error. The user stays on the same form with only an error message — this is a field constraint, not a workflow branch. | Remove this Alternative Path. Move the constraint to the Data Mappings Rules/Notes column for the Quantity field: e.g., "Required; numeric; must be > 0". |
| 3 | INFO | STR-010 | Screen 2: Cross-Reference Detail Form | `[FIGMA PENDING]` placeholder found in screen header. | Update screen name once Figma wireframes are confirmed. |

---

## Summary

| Category | ERROR | WARNING | INFO |
|----------|-------|---------|------|
| STRUCTURE | 0 | 0 | 0 |
| XREF | 0 | 0 | 0 |
| CLASS | 0 | 0 | 0 |
| DM | 0 | 0 | 0 |
| INT | 0 | 0 | 0 |
| LOGIC | 0 | 0 | 0 |
| CLARITY | 0 | 0 | 0 |
| LEGACY | 0 | 0 | 0 |
| **Total** | **0** | **0** | **0** |

**Review result**: [NEEDS REVISION / APPROVED WITH NOTES / APPROVED]

---

<!-- After outputting the report, ask the user:
     1. "Would you like me to save this review report? Suggested filename: REVIEW-[ModuleCode]-[FeatureName]-[YYYY-MM-DD].md in the outputs/ folder."
     2. If there are ERROR or WARNING findings: "Would you like me to apply the recommended fixes directly to the use case document?" -->

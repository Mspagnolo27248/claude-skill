# ADR-001: Soft-Delete Record Reactivation Pattern

**Status:** Proposed
**Date:** 2026-03-29
**Deciders:** TBD — pending group review

---

## Context

Many entities in this system use a **soft-delete pattern**: rather than physically removing a record, a flag field (e.g., `XDEL = 'D'`) marks it as deleted. The record is retained in the table for audit and referential integrity purposes and can, in principle, be restored at any time.

In the legacy system, the handling of these records was consistent but friction-heavy:

- Deleted records were hidden from standard views by default.
- Users could reveal them by enabling a filter such as "Include Deleted."
- If a user attempted to **Add** a new record whose natural key matched an existing soft-deleted record, the system blocked the operation with an error message.
- To restore a deleted record, the user was required to navigate to the deleted view, locate the record, and invoke a separate **Reactivate** action with its own confirmation screen.

As we migrate to a modern UI, the question of how to handle this conflict must be answered consistently across the entire system:

> **When a user attempts to Add a record whose natural key already exists as a soft-deleted record, what should the system do?**

This is not an edge case — it is a routine scenario whenever an entry is deleted and later needs to be re-used with the same identifying key.

---

## Decision Drivers

- **User experience** — Users should not be required to understand the soft-delete architecture to perform routine operations.
- **Transparency** — Users should not be surprised by silent data restoration or unintended field value overwrites.
- **Data integrity** — The system must prevent accidental restoration of stale or incorrect values without user awareness.
- **Consistency** — A single pattern applied across all modules reduces training burden, support overhead, and documentation complexity.
- **Auditability** — The full lifecycle of a record (created → deleted → restored) must remain traceable regardless of which path was used to restore it.

---

## Considered Options

---

### Option 1: Block Add with Error *(Current / Legacy Pattern)*

When Add detects a soft-deleted record with a matching natural key, return an error and block the operation entirely. The user must navigate to the "Include Deleted" view, locate the record, and invoke a dedicated Reactivate action.

**Pros:**
- Backend logic is simple: Add is always a pure insert; Reactivate is always a targeted flag update.
- Explicit separation of "create new" vs. "restore deleted" as distinct operations.
- No ambiguity about which action is being taken.

**Cons:**
- High friction: the user encounters a blocking error at the point of intent, must understand why it happened, navigate away, enable a filter, locate the record among potentially many deleted rows, and confirm a separate action — often 4 or more steps to resolve what may be a simple re-add.
- Error messages like "Value Already Exists, And Is Marked As Deleted" are technical jargon; most users do not think in terms of soft-delete flags.
- Forces users to understand system internals as a prerequisite to routine use.
- Inconsistent with modern web application conventions for in-flow conflict resolution.

---

### Option 2: Silent Upsert on Add

When Add detects a soft-deleted record with a matching natural key, automatically restore it and overwrite its non-key fields with the values the user submitted — with no notification.

**Pros:**
- Fewest steps from the user's perspective; the Add flow completes normally.
- Simple mental model: the user filled out the form and saved, and it worked.

**Cons:**
- Violates the **principle of least surprise**: the user may not realize they are restoring a previously deleted record that may have had different field values from what they intended to submit.
- Risk of silently inheriting stale data: if the old record's field values are pre-loaded and the user does not change them, they accept values they never reviewed.
- Removes all transparency about a record's deletion history.
- Creates downstream support liability: users may find data they do not recognize and cannot trace to any action they took.

---

### Option 3: Smart Add with Inline Notification *(Recommended)*

When Add detects a soft-deleted record with a matching natural key:

1. **Open the Add form** as normal, but **pre-populate non-key fields** with the deleted record's current stored values.
2. Display a **contextual inline notice** at the top of the form:
   > *"A deleted record with this key exists. Saving will restore and update it."*
3. The user may review, modify, or clear any of the pre-populated values before saving.
4. On save, the backend performs an **upsert**: clears the delete flag and updates the non-key fields with the submitted values.

The standalone Reactivate action (accessible via the "Include Deleted" filter) is **retained** as a secondary path for users who want to restore a record without modifying any of its field values.

**Pros:**
- **Transparent**: the user is informed a restoration is occurring before they commit.
- **Low friction**: the Add flow continues without detour; no separate screen, no error to resolve.
- **User retains control**: they can review and change the pre-populated values before saving; they are not accepting stale data unknowingly.
- **Handles both restore scenarios in one flow**: restore-as-is (leave fields unchanged) and restore-with-updates (modify fields) without requiring two different action paths.
- Consistent with how modern web applications handle in-flow conflict resolution — surfacing context rather than blocking or hiding it.

**Cons:**
- Slightly more complex backend: the Add handler must check for a soft-deleted key match before inserting and route to the upsert path when found.
- Requires an inline notification/banner component in the UI (minor implementation cost, reusable across modules).
- A blank Add form is now conditionally pre-populated, which may be unexpected for users who do not notice the notice — mitigated by making the inline notice visually distinct.

---

### Option 4: Prompt-to-Choose at Conflict

When Add detects a soft-deleted record with a matching natural key, interrupt the flow with a modal or inline prompt before opening the form:

> *"A deleted record with this key already exists. How would you like to proceed?"*
> `[Restore existing record]` `[View existing record]` `[Cancel]`

**Pros:**
- Most explicit: the user explicitly declares intent before any action is taken.
- No ambiguity about whether a restore or a create is occurring.

**Cons:**
- Interrupts the Add flow with an additional decision point before the user has even seen the form — adds a step rather than reducing steps.
- Forces a meta-decision ("what do I want to do?") before the user has enough context to decide confidently.
- In practice, users who reached Add intend to proceed; most will click "Restore existing record" reflexively, making the prompt noise rather than a meaningful gate.
- The same outcome is achievable with less friction via Option 3.

---

## Decision

**Option 3 — Smart Add with Inline Notification.**

This approach resolves the key conflict in-flow without blocking the user, overwriting data silently, or introducing an additional decision step. Pre-populating the form with existing field values makes the restore behavior visible and reviewable before the user commits. The inline notice satisfies the transparency requirement without requiring any understanding of the soft-delete mechanism.

The standalone Reactivate action is retained as a complementary path for users who discover a deleted record via the "Include Deleted" filter and want to restore it without modifying its values.

---

## Consequences

### Behavior Changes
- The **blocked Add error** for soft-deleted key conflicts is retired across all modules.
- The Add path now handles two sub-cases: (a) no existing record → normal insert, (b) soft-deleted record exists → open form pre-populated with inline notice, save as upsert.
- The error "Value Already Exists, And Is Marked As Deleted" (and equivalents) is removed from user-facing messaging.

### Documentation Changes
- Business rule templates for Add duplicate checks must describe both sub-cases:
  - Active duplicate → block with "Record already exists" (unchanged).
  - Soft-deleted duplicate → open form pre-populated + inline notice → upsert on save.
- Alternative Path naming in use case documents: rename "Duplicate Deleted Record on Add" paths to "Restore-on-Add from Deleted Record."
- Post-conditions for Add must include a sub-case for the upsert path (delete flag cleared, non-key fields updated).

### Implementation Consistency
- All modules with soft-deletable entities must implement the soft-deleted key check on Add.
- The UI requires an inline notification component that can be surfaced on any form screen; this should be a shared component, not duplicated per module.
- Audit logging for the upsert path must capture the restore event identically to an explicit Reactivate action.

### What Does Not Change
- Physical deletion is not performed; the soft-delete flag approach is unchanged.
- The "Include Deleted" filter and grid visibility rules are unchanged.
- The standalone Reactivate action remains available via the "Include Deleted" view.
- Active duplicate detection on Add is unchanged: if the matching record is active (not deleted), the operation is still blocked with "Record already exists."
- Entities with cascading soft-delete (e.g., deleting a parent also soft-deletes related child records) must evaluate whether the upsert-on-add path also requires cascading restoration of child records. This is entity-specific and must be documented per use case.

---

## References

- `UC-BI-ProductCodeCrossRef` — First use case where this conflict was identified during legacy migration review (BBPRXR.BXDEL pattern).
- `UC-BI-ShipToAddUpdate` — Secondary example featuring cascading soft-delete (CSDEL → CPDEL) and history snapshots; any upsert-on-add implementation must account for cascading restore logic where applicable.

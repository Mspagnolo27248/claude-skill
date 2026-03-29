# Sequence Diagram — Product Code Cross Reference

> Operations: Add, Update, Delete, Reactivate
> Endpoint base: /product-code-cross-references
> Soft delete: Yes — BBPRXR.BXDEL set to 'D'; record retained in table

---

```mermaid
sequenceDiagram
    actor User
    participant FE as Front End
    participant API as Backend API

    rect rgb(200, 230, 200)
        Note over User,API: Add — Happy Path
        User->>FE: Navigate to Product Code Cross-Reference List
        FE->>API: GET /product-code-cross-references?company=10 (200 OK)
        API-->>FE: Active cross-reference records
        FE-->>User: Display list screen
        User->>FE: Click Add, enter Xref Set and Product X-Ref Code
        Note over FE,API: BV002 both key fields required, BV003/BV004 duplicate check before form opens
        FE->>API: GET /product-code-cross-references/exists?company=10&xrefSet=X&productXrefCode=Y (200 OK)
        API-->>FE: { exists: false }
        FE-->>User: Open detail form (Xref Set and Product X-Ref Code pre-populated, read-only)
        User->>FE: Enter Product Code
        FE->>API: GET /products/lookup?company=10&productCode=P (200 OK)
        API-->>FE: { productDescription: "Widget Assembly" }
        FE-->>User: Display product description alongside Product Code field
        User->>FE: Enter Container Code
        FE->>API: GET /containers/lookup?company=10&containerCode=C (200 OK)
        API-->>FE: { containerDescription: "12x12 Carton" }
        FE-->>User: Display container description alongside Container Code field
        User->>FE: Enter Quantity Type, click Save
        FE->>API: POST /product-code-cross-references (201 Created)
        API-->>FE: Created record { bxdel: "" }
        FE-->>User: Confirm "Code [xrefSet]/[productXrefCode] has been created", refresh list
    end

    rect rgb(200, 215, 240)
        Note over User,API: Update — Happy Path
        User->>FE: Navigate to Product Code Cross-Reference List
        FE->>API: GET /product-code-cross-references?company=10 (200 OK)
        API-->>FE: Active cross-reference records
        FE-->>User: Display list screen
        User->>FE: Click Change on active record
        Note over FE,API: BV006 record must not be soft-deleted to allow change
        FE->>API: GET /product-code-cross-references/{xrefSet}/{productXrefCode}?company=10 (200 OK)
        API-->>FE: Full record data
        FE-->>User: Open detail form (keys read-only, Product Code, Container Code, Quantity Type editable)
        User->>FE: Change Product Code
        FE->>API: GET /products/lookup?company=10&productCode=P2 (200 OK)
        API-->>FE: { productDescription: "Bolt Assembly" }
        FE-->>User: Update product description display
        User->>FE: Click Save
        FE->>API: PUT /product-code-cross-references/{xrefSet}/{productXrefCode}?company=10 (200 OK)
        API-->>FE: Updated record
        FE-->>User: Confirm "Code [xrefSet]/[productXrefCode] has been changed", refresh list
    end

    rect rgb(245, 215, 200)
        Note over User,API: Delete — Happy Path
        User->>FE: Click Delete on active record
        FE-->>User: Show Delete/Reactivate Confirmation screen with record summary
        User->>FE: Confirm deletion
        FE->>API: DELETE /product-code-cross-references/{xrefSet}/{productXrefCode}?company=10 (200 OK)
        Note over API: Soft delete — BBPRXR.BXDEL set to D, record retained in table
        API-->>FE: Updated record { ..., bxdel: "D" }
        FE-->>User: Confirm "Code [xrefSet]/[productXrefCode] has been deleted", remove from active list
    end

    rect rgb(235, 220, 250)
        Note over User,API: Reactivate — Happy Path
        User->>FE: Toggle filter to include deleted records
        FE->>API: GET /product-code-cross-references?company=10&includeDeleted=true (200 OK)
        API-->>FE: Records including soft-deleted entries
        FE-->>User: Display list with deleted records highlighted in blue
        User->>FE: Click Delete/Reactivate on deleted record
        FE-->>User: Show Reactivation Confirmation screen with record summary
        User->>FE: Confirm reactivation
        FE->>API: POST /product-code-cross-references/{xrefSet}/{productXrefCode}/reactivate?company=10 (200 OK)
        API-->>FE: Reactivated record { ..., bxdel: "" }
        FE-->>User: Confirm "Code [xrefSet]/[productXrefCode] has been reactivated", refresh list
    end
```

---

## Notes

- **Endpoint base path**: Derived from "Product Code Cross Reference" → lowercase, hyphenated, pluralized → `/product-code-cross-references`.
- **Composite key**: Company is session-scoped and passed as `?company=10`. Xref Set and Product X-Ref Code are the distinguishing key fields and form the path segments `/{xrefSet}/{productXrefCode}`. Mark as `[API KEY STRUCTURE TBD]` until confirmed with the API team.
- **Inline lookups**: Product description (GSPROD) and container description (GSCNTR) are shown as separate GET calls triggered on field blur/exit. These are real API calls the front end must implement — not client-side cache operations. Endpoint paths `/products/lookup` and `/containers/lookup` are assumed from source table names; mark as `[API PATH TBD]` until confirmed with the API team.
- **Existence pre-check on Add**: The `GET .../exists` call is a UX optimization to surface BV003/BV004 before the form opens. The backend must still enforce the duplicate check on `POST` and return `409 Conflict` if a duplicate is found server-side. If the API team prefers a single `POST` with `409 Conflict` over a pre-check, remove the existence GET and add a `409 Conflict` note on the `POST` arrow.
- **Delete blocked path**: BV003/BV004 errors surface as `409 Conflict` on `POST`. If BV005 fires (record not found for Change/Delete/Display), the API returns `404 Not Found`. BV006 (deleted record cannot be changed) returns `422 Unprocessable Entity`.
- **Inquiry / Display mode**: Not shown as a separate section. Display flows are covered by the `GET` calls within Add and Update. The front end disables all write actions (Add, Change, Delete/Reactivate) when launched in Inquiry (`INQ`) mode per BV007.

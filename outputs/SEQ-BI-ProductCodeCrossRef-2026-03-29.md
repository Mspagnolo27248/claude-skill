# Sequence Diagram — Product Code Cross Reference

> Operations: Add, Update, Delete, Reactivate
> Endpoint base: /product-code-cross-references
> Soft delete: Yes — BBPRXR.BXDEL set to 'D', record retained in table

---

```mermaid
sequenceDiagram
    actor User
    participant FE as Front End
    participant API as Backend API

    rect rgb(200, 230, 200)
        Note over User,API: Add - Happy Path
        User->>FE: Navigate to Product Code Cross-Reference List
        FE->>API: GET /product-code-cross-references (200 OK)
        API-->>FE: Active cross-reference records
        FE-->>User: Display list screen
        User->>FE: Click Add, enter Xref Set and Product X-Ref Code
        Note over FE,API: BV002 - both key fields required, BV003 - duplicate check before form opens
        FE->>API: GET /product-code-cross-references/exists (200 OK)
        API-->>FE: Record does not exist
        FE-->>User: Open detail form with keys pre-populated and read-only
        User->>FE: Enter Product Code
        FE->>API: GET /products/lookup (200 OK)
        API-->>FE: Product description
        FE-->>User: Display product description alongside Product Code field
        User->>FE: Enter Container Code
        FE->>API: GET /containers/lookup (200 OK)
        API-->>FE: Container description
        FE-->>User: Display container description alongside Container Code field
        User->>FE: Enter Quantity Type and click Save
        FE->>API: POST /product-code-cross-references (201 Created)
        API-->>FE: Created record
        FE-->>User: Confirm Code has been created, refresh list
    end

    rect rgb(200, 215, 240)
        Note over User,API: Update - Happy Path
        User->>FE: Navigate to Product Code Cross-Reference List
        FE->>API: GET /product-code-cross-references (200 OK)
        API-->>FE: Active cross-reference records
        FE-->>User: Display list screen
        User->>FE: Click Change on active record
        Note over FE,API: BV005 - Change disabled for soft-deleted records
        FE->>API: GET /product-code-cross-references/xrefSet/productXrefCode (200 OK)
        API-->>FE: Full record data
        FE-->>User: Open detail form, keys read-only, non-key fields editable
        User->>FE: Change Product Code
        FE->>API: GET /products/lookup (200 OK)
        API-->>FE: Updated product description
        FE-->>User: Update product description display
        User->>FE: Click Save
        FE->>API: PUT /product-code-cross-references/xrefSet/productXrefCode (200 OK)
        API-->>FE: Updated record
        FE-->>User: Confirm Code has been changed, refresh list
    end

    rect rgb(245, 215, 200)
        Note over User,API: Delete - Happy Path
        User->>FE: Click Delete on active record
        FE-->>User: Show Delete/Reactivate Confirmation screen with record summary
        User->>FE: Confirm deletion
        FE->>API: DELETE /product-code-cross-references/xrefSet/productXrefCode (200 OK)
        Note over API: Soft delete - BBPRXR.BXDEL set to D, record retained in table
        API-->>FE: Updated record with delete flag set
        FE-->>User: Confirm Code has been deleted, remove from active list
    end

    rect rgb(235, 220, 250)
        Note over User,API: Reactivate - Happy Path
        User->>FE: Toggle filter to include deleted records
        FE->>API: GET /product-code-cross-references?includeDeleted=true (200 OK)
        API-->>FE: Records including soft-deleted entries
        FE-->>User: Display list with deleted records highlighted in blue
        User->>FE: Click Delete/Reactivate on deleted record
        FE-->>User: Show Reactivation Confirmation screen with record summary
        User->>FE: Confirm reactivation
        FE->>API: POST /product-code-cross-references/xrefSet/productXrefCode/reactivate (200 OK)
        API-->>FE: Reactivated record with delete flag cleared
        FE-->>User: Confirm Code has been reactivated, refresh list
    end
```

---

## Notes

- **Endpoint base path**: Derived from "Product Code Cross Reference" → `/product-code-cross-references`.
- **Composite key**: The record is uniquely addressed by Company + Xref Set + Product X-Ref Code. Company is session-scoped; Xref Set and Product X-Ref Code form path segments. Mark as `[API KEY STRUCTURE TBD]` until confirmed with the API team.
- **Inline lookups**: Product description (GSPROD) and container description (GSCNTR/GSCNTR1) are separate GET calls triggered on field entry. Endpoint paths `/products/lookup` and `/containers/lookup` are assumed; mark as `[API PATH TBD]` until confirmed.
- **Existence pre-check on Add**: The `GET .../exists` call surfaces BV003 before the form opens. The backend must still enforce the duplicate check on `POST` and return `409 Conflict` if detected there.
- **Inquiry/Display mode**: Not shown as a separate section. Display flows are covered by the GET calls at the start of Add and Update. The front end disables all write actions when launched in read-only mode (BV006).

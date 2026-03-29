# Work with Product Code Cross Reference

**Gherkin Style**

**User Story**
As a Billing User, I want to create, view, update, and delete product code cross-reference entries so that customer product codes are accurately mapped to internal product and container codes for billing purposes.

---

### Pre-conditions

- User has edit access to the Billing module; read-only access restricts to Display operations only
- Company number is valid and exists in BICONT (Billing Company Control)
- Product cross-reference records are accessible in BBPRXR for the user's company

### Post-conditions

**On Add:**
- New record written to BBPRXR with: BXCONO (company), BXXSET (xref set), BXPXRC (product xref code), BXPROD (product code), BXCNTR (container code), BXQTTY (quantity type); BXDEL remains blank
- Cross-reference list refreshes and repositions to the newly created record
- Confirmation message displays: "Code [xrefSet]/[productXrefCode] has been created"

**On Change:**
- BBPRXR record updated: BXPROD, BXCNTR, and BXQTTY may be modified; key fields BXCONO, BXXSET, and BXPXRC are unchanged
- Cross-reference list refreshes with the updated values
- Confirmation message displays: "Code [xrefSet]/[productXrefCode] has been changed"

**On Delete (soft delete):**
- BBPRXR.BXDEL set to 'D'; record is retained in the table
- Deleted record is removed from the active list (visible only when the "Include Deleted" filter is enabled)
- Confirmation message displays: "Code [xrefSet]/[productXrefCode] has been deleted"

**On Reactivate:**
- BBPRXR.BXDEL cleared to blank; record is restored to active state
- Reactivated record re-appears in the active list
- Confirmation message displays: "Code [xrefSet]/[productXrefCode] has been reactivated"

---

### UI Screens & Acceptance Criteria

> *Note: Screen names are functional; Figma wireframe names may differ. Update screen names once wireframes are confirmed.*

---

#### Screen 1: Cross-Reference List Screen

**Components**
- Filter Bar (reference Data Mappings section)
- Cross-Reference List Grid (reference Data Mappings section)

**Happy Path**
Scenario: User loads and navigates the cross-reference list with edit access

- **Given** the user navigates to the Product Code Cross-Reference module with edit access
- **When** the list screen loads
- **Then** the system validates the company number against BICONT (BV001)
- **And** the company name displays alongside the company number in the filter bar
- **And** the grid displays active cross-reference records for the company, ordered by Xref Set and Product X-Ref Code
- **And** each row shows: Xref Set, Product X-Ref Code, Product Code, Product Description (from GSPROD), Container Code, Container Description (from GSCNTR), and Quantity Type
- **And** Add, Change, Delete/Reactivate, and Display actions are available for each record

**Alternative Path 1A: Read-Only Access**
Scenario: User accesses the list with read-only access

- **Given** the user accesses the Product Code Cross-Reference module with read-only access (BV006)
- **When** the list screen loads
- **Then** all input fields are globally protected
- **And** only the Display action is available; Add, Change, and Delete/Reactivate actions are not shown
- **And** the list displays records in the same format as edit access mode

---

#### Screen 2: Cross-Reference Detail Form [FIGMA PENDING]

**Components**
- Key Fields (reference Data Mappings section)
- Detail Fields (reference Data Mappings section)

**Happy Path — Add**
Scenario: User creates a new cross-reference entry

- **Given** the user is on the Cross-Reference List Screen with edit access
- **When** the user clicks Add and enters a Xref Set and Product X-Ref Code
- **Then** the system checks whether the combination already exists in BBPRXY (BV002, BV003)
- **And** the detail form opens with Xref Set and Product X-Ref Code pre-populated and read-only
- **When** the user enters a Product Code
- **Then** the system retrieves and displays the product description from GSPROD alongside the Product Code field
- **When** the user enters a Container Code
- **Then** the system retrieves and displays the container description from GSCNTR alongside the Container Code field
- **When** the user enters Quantity Type and clicks Save
- **Then** the new record is written to BBPRXR
- **And** confirmation message displays: "Code [xrefSet]/[productXrefCode] has been created"
- **And** the list refreshes and repositions to the new record

**Happy Path — Change**
Scenario: User modifies an existing cross-reference entry

- **Given** the user selects an active cross-reference record on the list and clicks Change
- **Then** the system retrieves the full record from BBPRXY (BV004)
- **And** the detail form opens with Company, Xref Set, and Product X-Ref Code read-only; Product Code, Container Code, and Quantity Type editable
- **When** the user changes the Product Code
- **Then** the system retrieves and displays the updated product description from GSPROD
- **When** the user changes the Container Code
- **Then** the system retrieves and displays the updated container description from GSCNTR
- **When** the user clicks Save
- **Then** the record is updated in BBPRXR
- **And** confirmation message displays: "Code [xrefSet]/[productXrefCode] has been changed"
- **And** the list refreshes with the updated values

**Alternative Path 2A: Duplicate Active Record on Add**
Scenario: User attempts to create a cross-reference entry that already exists as an active record

- **Given** the user clicks Add and enters a Xref Set and Product X-Ref Code
- **When** an active record (BXDEL ≠ 'D') with the same Company, Xref Set, and Product X-Ref Code already exists in BBPRXY (BV003)
- **Then** the system displays an error: "Record already exists"
- **And** the detail form does not open; the user remains on the list screen

**Alternative Path 2B: Duplicate Deleted Record on Add**
Scenario: User attempts to create a cross-reference entry that exists but is marked as deleted

- **Given** the user clicks Add and enters a Xref Set and Product X-Ref Code
- **When** a deleted record (BXDEL = 'D') with the same Company, Xref Set, and Product X-Ref Code exists in BBPRXY (BV003)
- **Then** the system displays: "Value Already Exists, And Is Marked As Deleted"
- **And** the detail form does not open; the user remains on the list screen

---

#### Screen 3: Delete/Reactivate Confirmation Screen [FIGMA PENDING]

**Components**
- Record Summary (reference Data Mappings section)

**Happy Path — Delete**
Scenario: User soft-deletes an active cross-reference entry

- **Given** the user selects an active record on the Cross-Reference List Screen and clicks Delete/Reactivate
- **Then** the confirmation screen displays with the record summary (Xref Set, Product X-Ref Code, Product Code, Container Code, Quantity Type)
- **When** the user confirms deletion
- **Then** BBPRXR.BXDEL is set to 'D'; the record is retained in the table
- **And** confirmation message displays: "Code [xrefSet]/[productXrefCode] has been deleted"
- **And** the deleted record is removed from the active list

**Alternative Path 3A: Reactivate Deleted Record**
Scenario: User reactivates a soft-deleted cross-reference entry

- **Given** the user enables the "Include Deleted" filter on the list screen to display deleted records
- **And** the user selects a deleted record and clicks Delete/Reactivate
- **Then** the confirmation screen displays with the record summary and indicates the record will be reactivated
- **When** the user confirms reactivation
- **Then** BBPRXR.BXDEL is cleared to blank; the record is restored to active state
- **And** confirmation message displays: "Code [xrefSet]/[productXrefCode] has been reactivated"
- **And** the list refreshes to show the reactivated record in the active list

---

### Business Rules

| Rule ID | Name | Description |
|---------|------|-------------|
| BV001 | Company Validation | Company number must exist in BICONT (Billing Company Control). If the company is not found or is zero, the cross-reference list is not loaded and an error is displayed. The company name (BICONT.BCNAME) is displayed alongside the company number upon successful validation. |
| BV002 | Add: Key Fields Required | When adding a new cross-reference entry, both Xref Set (BBPRXR.BXXSET) and Product X-Ref Code (BBPRXR.BXPXRC) must be provided. If either is blank, an error is displayed and the operation is blocked. |
| BV003 | Add: Duplicate Record Check | Before creating a new entry, the system checks BBPRXY for a record matching Company + Xref Set + Product X-Ref Code. If an active record (BXDEL ≠ 'D') is found, the error "Record already exists" is displayed. If a deleted record (BXDEL = 'D') is found, the message "Value Already Exists, And Is Marked As Deleted" is displayed. In both cases the create operation is blocked. |
| BV004 | Non-Add: Record Must Exist | For Change, Delete/Reactivate, and Display operations, the record must exist in BBPRXY (keyed by Company + Xref Set + Product X-Ref Code). If the record is not found, the error "Record not found" is displayed and the operation is blocked. |
| BV005 | Deleted Record Cannot Be Changed | Records with BBPRXR.BXDEL = 'D' cannot be modified via the Change operation. The Change action is disabled for deleted records. Only the Delete/Reactivate action is available for deleted records, enabling reactivation. |
| BV006 | Read-Only Access Restricts to Display Only | When accessed with read-only access, all input fields are globally protected and only the Display action is permitted. Add, Change, and Delete/Reactivate actions are not available. |

---

#### Integration Points (Internal)

| Integration | Description | Direction |
|-------------|-------------|-----------|
| Product Code Cross-Reference (BBPRXR / BBPRXY) | Primary table for creating, reading, updating, and soft-deleting cross-reference entries. Keyed by BXCONO + BXXSET + BXPXRC. BBPRXY is the logical file used for keyed access; BBPRXR is the physical file. | Bidirectional |
| Billing Company Control (BICONT) | Validate company number (BCCO) and retrieve company name (BCNAME) for display on the list screen filter bar. | Inbound (read) |
| Product Master (GSPROD) | Look up product description (TPDESC) by company (BXCONO) and product code (BXPROD) for display in the list grid and detail form. Cleared when product code is blank or not found. | Inbound (read) |
| Container Master (GSCNTR / GSCNTR1) | Look up container description (TCDESL) by container alpha code (BXCNTR) for display in the list grid and detail form. Cleared when container code is blank or not found. | Inbound (read) |
| System Table (GSTABL) | Provide valid Xref Set values (table type 'BBXSET') to support lookup/prompting on the Xref Set filter field. | Inbound (read) |

#### Integration Points (External)

| Integration | Description | Direction |
|-------------|-------------|-----------|
| None | No external integrations are defined for this use case. | N/A |

---

### Data Mappings for Components

#### Screen 1: Cross-Reference List Screen — Filter Bar

**Screen**: Cross-Reference List Screen
**Component**: Filter Bar

| UI Field Name | DB Mapping | Rules/Notes |
|---------------|------------|-------------|
| Company | BBPRXR.BXCONO | Required; numeric; default value 10; validated against BICONT (BV001) |
| Company Name | BICONT.BCNAME | Read-only; auto-populated after successful company validation |
| Xref Set | BBPRXR.BXXSET | Optional positioning filter; max 6 characters; supports lookup via GSTABL (table type 'BBXSET') |
| Product X-Ref Code | BBPRXR.BXPXRC | Optional positioning filter; max 20 characters |
| Product Code | BBPRXR.BXPROD | Optional non-key filter; max 4 characters; supports lookup via GSPROD |
| Container Code | BBPRXR.BXCNTR | Optional non-key filter; max 3 characters; supports lookup via GSCNTR1 |
| Quantity Type | BBPRXR.BXQTTY | Optional non-key filter; max 1 character |
| Include Deleted Toggle | Calculated: filter state | Default: exclude deleted records (BXDEL = 'D'); when toggled on, deleted records are included and visually distinguished (highlighted in blue) |

#### Screen 1: Cross-Reference List Screen — Cross-Reference List Grid

**Screen**: Cross-Reference List Screen
**Component**: Cross-Reference List Grid

| UI Field Name | DB Mapping | Rules/Notes |
|---------------|------------|-------------|
| Xref Set | BBPRXR.BXXSET | Read-only in grid; max 6 characters |
| Product X-Ref Code | BBPRXR.BXPXRC | Read-only in grid; max 20 characters |
| Product Code | BBPRXR.BXPROD | Read-only in grid; max 4 characters |
| Product Description | GSPROD.TPDESC | Read-only; looked up by BXCONO + BXPROD; blank if product code is blank or product not found |
| Container Code | BBPRXR.BXCNTR | Read-only in grid; max 3 characters |
| Container Description | GSCNTR.TCDESL | Read-only; looked up by BXCNTR via alpha key (GSCNTR1 logical); blank if container code is blank or not found |
| Quantity Type | BBPRXR.BXQTTY | Read-only in grid; max 1 character |
| Delete Indicator | BBPRXR.BXDEL | Shown only when BXDEL = 'D'; deleted records are visually distinguished (highlighted in blue) |

#### Screen 2: Cross-Reference Detail Form — Key Fields

**Screen**: Cross-Reference Detail Form
**Component**: Key Fields

| UI Field Name | DB Mapping | Rules/Notes |
|---------------|------------|-------------|
| Company | BBPRXR.BXCONO | Read-only; session-scoped company |
| Xref Set | BBPRXR.BXXSET | Required on Add (BV002); read-only once form opens; max 6 characters |
| Product X-Ref Code | BBPRXR.BXPXRC | Required on Add (BV002); read-only once form opens; max 20 characters |

#### Screen 2: Cross-Reference Detail Form — Detail Fields

**Screen**: Cross-Reference Detail Form
**Component**: Detail Fields

| UI Field Name | DB Mapping | Rules/Notes |
|---------------|------------|-------------|
| Product Code | BBPRXR.BXPROD | Editable on Add and Change; read-only on Display; max 4 characters; triggers product description lookup on entry |
| Product Description | GSPROD.TPDESC | Read-only; auto-populated from GSPROD when Product Code is entered; blank if product code is blank or product not found |
| Container Code | BBPRXR.BXCNTR | Editable on Add and Change; read-only on Display; max 3 characters; triggers container description lookup on entry |
| Container Description | GSCNTR.TCDESL | Read-only; auto-populated from GSCNTR when Container Code is entered; blank if container code is blank or not found |
| Quantity Type | BBPRXR.BXQTTY | Editable on Add and Change; read-only on Display; max 1 character |

#### Screen 3: Delete/Reactivate Confirmation Screen — Record Summary

**Screen**: Delete/Reactivate Confirmation Screen
**Component**: Record Summary

| UI Field Name | DB Mapping | Rules/Notes |
|---------------|------------|-------------|
| Xref Set | BBPRXR.BXXSET | Read-only; displays the selected record's xref set |
| Product X-Ref Code | BBPRXR.BXPXRC | Read-only; displays the selected record's product xref code |
| Product Code | BBPRXR.BXPROD | Read-only; displays the selected record's product code |
| Container Code | BBPRXR.BXCNTR | Read-only; displays the selected record's container code |
| Quantity Type | BBPRXR.BXQTTY | Read-only; displays the selected record's quantity type |

---

### Notes

- The Change action must be disabled or hidden for deleted records (BXDEL = 'D') in the list grid; only Delete/Reactivate is available for deleted records (BV005).
- The "Include Deleted" toggle is off by default; when enabled, deleted records are visually distinguished from active records (highlighted in blue).
- When Xref Set and Product X-Ref Code are both entered as positioning filters, the list positions to records matching that exact key prefix. When only Xref Set is provided, positioning is by company + xref set. When neither is provided, positioning is by company only.
- Non-key filters (Product Code, Container Code, Quantity Type) are applied after key-based positioning during sequential loading; they are not key-based and may cause visible gaps in the list.
- The Xref Set field supports lookup prompting via GSTABL (table type 'BBXSET'); Product Code supports prompting via GSPROD; Container Code supports prompting via GSCNTR1.
- Read-only access (BV006) is a runtime parameter set by the calling context; it is not user-configurable from within the module.
- File group handling (live 'G' vs. test 'Z' data environments) is an infrastructure concern and is not exposed in the UI.
- Screen names marked [FIGMA PENDING] should be updated once wireframes are confirmed.

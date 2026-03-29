# Work with Product Code Cross Reference

**Gherkin Style**

**User Story**
As a Billing User, I want to search, create, change, delete, and reactivate product code cross-reference entries so that external product cross-reference codes are accurately mapped to internal product codes, container codes, and quantity types for billing operations.

---

### Pre-conditions

- User has access to the Billing module and the program is launched with a valid run mode ('MNT' for Maintenance or 'INQ' for Inquiry)
- Company 10 record exists in BICONT
- For Change, Delete/Reactivate, or Display operations: the target record exists in BBPRXR with the specified Company, Xref Set, and Product X-Ref Code

### Post-conditions

- **Create**: New record inserted into BBPRXR with BXCONO, BXXSET, BXPXRC, BXPROD, BXCNTR, and BXQTTY populated; BXDEL = blank
- **Change**: Existing BBPRXR record updated (BXPROD, BXCNTR, and/or BXQTTY modified as entered)
- **Delete**: BBPRXR.BXDEL set to 'D'; record is retained in the table (soft delete)
- **Reactivate**: BBPRXR.BXDEL cleared to blank; record becomes active again
- Grid refreshes after each successful operation and displays a confirmation message

---

### UI Screens & Acceptance Criteria

> *Note: Screen names are functional; Figma wireframe names may differ. Update screen names once wireframes are confirmed.*

---

#### Screen 1: Product Code Cross-Reference List Screen

**Components**
- Filter Header (reference Data Mappings section)
- Cross-Reference Grid (reference Data Mappings section)

**Happy Path**
Scenario: User manages cross-reference entries in Maintenance mode

- **Given** the user opens the screen in Maintenance mode
- **And** company 10 is validated against BICONT (BV001)
- **When** the screen loads
- **Then** the grid displays active cross-reference records for company 10, ordered by Xref Set and Product X-Ref Code
- **And** deleted entries (BBPRXR.BXDEL = 'D') are excluded by default
- **And** each row shows: Xref Set, Product X-Reference, Product Code, Product Description, Container Code, Container Description, and Quantity Type
- **When** the user enters filter values in any combination of Xref Set, Product X-Ref Code, Product Code, Container Code, or Quantity Type
- **Then** the grid reloads showing only records matching all specified filters
- **When** the user selects the Create action and enters Xref Set and Product X-Ref Code
- **And** no record with those keys exists in BBPRXR (BV003, BV004)
- **Then** the system navigates to the Cross-Reference Detail Form in create mode
- **And** upon successful save, returns to the list screen with confirmation: "Code [xref set]/[product xref code] has been created"
- **When** the user selects the Change action on an active grid row
- **Then** the system navigates to the Cross-Reference Detail Form in edit mode with the selected record loaded
- **And** upon successful save, returns to the list screen with confirmation: "Code [xref set]/[product xref code] has been changed"
- **When** the user selects the Display action on any grid row
- **Then** the system opens the Cross-Reference Detail Form in read-only mode
- **When** the user selects Delete/Reactivate on an active record
- **Then** the delete/reactivate is processed via the Delete/Reactivate Confirmation screen
- **And** the system returns to the list screen with confirmation: "Code [xref set]/[product xref code] has been deleted"
- **And** the record is retained in BBPRXR with BXDEL = 'D'

**Alternative Path 1A: Inquiry Mode**
Scenario: User accesses the screen in read-only (Inquiry) mode

- **Given** the screen is launched in Inquiry mode
- **When** the screen loads
- **Then** all input and action fields are globally protected (read-only) (BV007)
- **And** Create (option 1), Change (option 2), and Delete/Reactivate (option 4) are not available
- **And** only Display (option 5) is permitted
- **When** the user selects Display on a grid row
- **Then** the system opens the Cross-Reference Detail Form in read-only mode

**Alternative Path 1B: Reactivate a Soft-Deleted Record**
Scenario: User reactivates a previously deleted cross-reference entry

- **Given** the user toggles the filter to include deleted entries
- **And** a record is displayed in blue with BBPRXR.BXDEL = 'D'
- **When** the user selects Delete/Reactivate (option 4) on the deleted record
- **Then** the reactivation is processed via the Delete/Reactivate Confirmation screen
- **And** the system returns to the list screen with confirmation: "Code [xref set]/[product xref code] has been reactivated"
- **And** BBPRXR.BXDEL is cleared to blank for that record

---

#### Screen 2: Cross-Reference Detail Form

> *Note: This screen is implemented by program BB935, called with parameters: Company, Xref Set, Product X-Ref Code, Mode ('MNT'/'INQ'), and File Group. Full detail screen specification is in the BB935 BRD. Key behavior is described here for end-to-end traceability. Screen names are [FIGMA PENDING].*

**Components**
- Record Identity Header (reference Data Mappings section)
- Cross-Reference Mapping Fields (reference Data Mappings section)

**Happy Path — Create New Entry**
Scenario: User creates a new product code cross-reference entry

- **Given** the user arrives from the list screen with a valid Xref Set and Product X-Ref Code entered (BV002)
- **And** no active or deleted record with those keys exists in BBPRXR (BV003, BV004)
- **When** the Cross-Reference Detail Form opens in create mode
- **Then** Company, Xref Set, and Product X-Ref Code are pre-populated and read-only
- **And** Product Code, Container Code, and Quantity Type fields are editable
- **When** the user enters a Product Code
- **Then** the product description is looked up from GSPROD and displayed alongside the code
- **When** the user enters a Container Code
- **Then** the container description is looked up from GSCNTR and displayed alongside the code
- **When** the user saves
- **Then** the new record is written to BBPRXR with BXDEL = blank
- **And** the screen returns to the list screen with the confirmation message

**Happy Path — Change Existing Entry**
Scenario: User modifies an existing active cross-reference entry

- **Given** the user arrives from the list screen with an active record selected (BBPRXR.BXDEL ≠ 'D') (BV006)
- **When** the Cross-Reference Detail Form opens in edit mode
- **Then** Company, Xref Set, and Product X-Ref Code are displayed and read-only
- **And** Product Code, Container Code, and Quantity Type are editable
- **When** the user modifies fields and saves
- **Then** BBPRXR is updated with the new values
- **And** the screen returns to the list screen with the confirmation message

---

#### Screen 3: Delete/Reactivate Confirmation

> *Note: This screen is implemented by program BB9354, called with parameters: Company, Xref Set, Product X-Ref Code, File Group, and Return Flag. Confirmation screen details are [FIGMA PENDING].*

**Components**
- Record Summary (reference Data Mappings section)

**Happy Path — Delete Active Record**
Scenario: User confirms soft-deletion of an active cross-reference entry

- **Given** the user selects Delete/Reactivate on an active record from the list screen
- **When** the Delete/Reactivate Confirmation screen opens
- **Then** the Company, Xref Set, and Product X-Ref Code of the selected record are displayed
- **When** the user confirms the deletion
- **Then** BBPRXR.BXDEL is set to 'D' (soft delete; record is not physically removed)
- **And** the system returns to the list screen

---

### Business Rules

| Rule ID | Name | Description |
|---------|------|-------------|
| BV001 | Company Validation | Company number in the filter header must exist in BICONT (BCCO match) and must be non-zero. Grid load is blocked if the company is not found or is zero. |
| BV002 | Create Requires Both Key Fields | For Create operations, both BBPRXR.BXXSET (Xref Set) and BBPRXR.BXPXRC (Product X-Ref Code) must be specified. Neither may be blank. Error: "Must specify xref set and product xref". |
| BV003 | Create Blocked: Active Record Exists | When creating, if a record with matching BXCONO + BXXSET + BXPXRC already exists in BBPRXR and BXDEL ≠ 'D', the create is blocked with error: "Record already exists". |
| BV004 | Create Blocked: Deleted Record Exists | When creating, if a record with matching keys exists in BBPRXR and BXDEL = 'D', the create is blocked with message: "Value Already Exists, And Is Marked As Deleted". User must reactivate the existing record via option 4 before a new record with those keys can be created. |
| BV005 | Non-Create: Record Must Exist | For Change (option 2), Delete/Reactivate (option 4), and Display (option 5) operations initiated via direct access (entering keys in the filter header), the record must exist in BBPRXR. Error: "Record not found" if not found. |
| BV006 | Deleted Record Cannot Be Changed | Records with BBPRXR.BXDEL = 'D' cannot be changed. Attempting Change (option 2) on a deleted record is blocked with message: "Cannot Modify A Deleted Record". Options 4 (Delete/Reactivate) and 5 (Display) remain available on deleted records. |
| BV007 | Inquiry Mode Restricts to Display Only | When launched in Inquiry ('INQ') mode, options 1 (Create), 2 (Change), and 4 (Delete/Reactivate) are not permitted. Only option 5 (Display) is available. All input fields are globally protected. |

---

#### Integration Points (Internal)

| Integration | Description | Direction |
|-------------|-------------|-----------|
| Product Cross-Reference (BBPRXR / BBPRXY) | Primary data table. Read for grid display and record existence checks; written on create; updated on change; BXDEL toggled on delete/reactivate. | Bidirectional |
| Billing Company Control (BICONT) | Validates the company number and retrieves company name (BICONT.BCNAME) for display in the filter header. | Inbound (read) |
| Product Master (GSPROD) | Looks up product description (GSPROD.TPDESC) using BXCONO + BXPROD key; displayed in the grid and detail form. | Inbound (read) |
| Container Master (GSCNTR / GSCNTR1) | Looks up container long description (GSCNTR.TCDESL) using BXCNTR alpha key; displayed in the grid and detail form. | Inbound (read) |
| System Table (GSTABL) | Provides valid cross-reference set codes (table type 'BBXSET') via F4 lookup on the Xref Set filter field. | Inbound (read) |
| Detail Maintenance Program (BB935) | Called for Create, Change, and Display actions. Receives: Company, Xref Set, Product X-Ref Code, Mode ('MNT'/'INQ'), File Group, Return Flag. Returns '1' (success) or '0' (no action). | Bidirectional |
| Delete/Reactivate Program (BB9354) | Called for Delete/Reactivate actions. Receives: Company, Xref Set, Product X-Ref Code, File Group, Return Flag. Returns 'D' (deleted), 'A' (reactivated), or '0' (no action). | Bidirectional |

#### Integration Points (External)

| Integration | Description | Direction |
|-------------|-------------|-----------|
| None | No external integrations defined for this use case. | N/A |

---

### Data Mappings for Components

#### Screen 1: Product Code Cross-Reference List Screen — Filter Header

**Screen**: Product Code Cross-Reference List Screen
**Component**: Filter Header

| UI Field Name | DB Mapping | Rules/Notes |
|---------------|------------|-------------|
| Company | BICONT.BCCO | Required; validated against BICONT (BV001); default 10; Numeric, 2 |
| Company Name | BICONT.BCNAME | Read-only; auto-populated after successful company validation; String, 30 |
| Xref Set | BBPRXR.BXXSET | Optional; positions grid at matching Xref Set (two-key); F4 lookup via GSTABL (type 'BBXSET'); String, 6 |
| Product X-Ref Code | BBPRXR.BXPXRC | Optional; combined with Xref Set for three-key grid positioning; String, 20 |
| Product Code | BBPRXR.BXPROD | Optional non-key filter; records not matching are skipped; F4 lookup via LGSPROD; String, 4 |
| Container Code | BBPRXR.BXCNTR | Optional non-key filter; records not matching are skipped; F4 lookup via LGSCNTR1; String, 3 |
| Quantity Type | BBPRXR.BXQTTY | Optional non-key filter; records not matching are skipped; String, 1 |

#### Screen 1: Product Code Cross-Reference List Screen — Cross-Reference Grid

**Screen**: Product Code Cross-Reference List Screen
**Component**: Cross-Reference Grid

| UI Field Name | DB Mapping | Rules/Notes |
|---------------|------------|-------------|
| Xref Set | BBPRXR.BXXSET | Read-only; String, 6 |
| Product X-Reference | BBPRXR.BXPXRC | Read-only; String, 20 |
| Product Code | BBPRXR.BXPROD | Read-only; String, 4 |
| Product Description | GSPROD.TPDESC | Read-only; looked up from GSPROD (key: BXCONO + BXPROD); blank if product not found; String, 30 |
| Container Code | BBPRXR.BXCNTR | Read-only; String, 3 |
| Container Description | GSCNTR.TCDESL | Read-only; looked up from GSCNTR via alpha key (BXCNTR); blank if not found; String, 22 |
| Quantity Type | BBPRXR.BXQTTY | Read-only; String, 1 |
| Del | BBPRXR.BXDEL | Displayed only when BXDEL = 'D'; rows with delete flag set are shown in blue; String, 1 |

#### Screen 2: Cross-Reference Detail Form — Record Identity Header

**Screen**: Cross-Reference Detail Form
**Component**: Record Identity Header

| UI Field Name | DB Mapping | Rules/Notes |
|---------------|------------|-------------|
| Company | BBPRXR.BXCONO | Read-only; passed from list screen; Numeric, 2 |
| Xref Set | BBPRXR.BXXSET | Read-only in Change/Display mode; editable and required in Create mode (BV002); String, 6 |
| Product X-Ref Code | BBPRXR.BXPXRC | Read-only in Change/Display mode; editable and required in Create mode (BV002); String, 20 |

#### Screen 2: Cross-Reference Detail Form — Cross-Reference Mapping Fields

**Screen**: Cross-Reference Detail Form
**Component**: Cross-Reference Mapping Fields

| UI Field Name | DB Mapping | Rules/Notes |
|---------------|------------|-------------|
| Product Code | BBPRXR.BXPROD | Editable in MNT mode; read-only in INQ mode; String, 4 |
| Product Description | GSPROD.TPDESC | Read-only; auto-populated from GSPROD on product code entry; blank if not found; String, 30 |
| Container Code | BBPRXR.BXCNTR | Editable in MNT mode; read-only in INQ mode; String, 3 |
| Container Description | GSCNTR.TCDESL | Read-only; auto-populated from GSCNTR on container code entry; blank if not found; String, 22 |
| Quantity Type | BBPRXR.BXQTTY | Editable in MNT mode; read-only in INQ mode; String, 1 |

#### Screen 3: Delete/Reactivate Confirmation — Record Summary

**Screen**: Delete/Reactivate Confirmation
**Component**: Record Summary

| UI Field Name | DB Mapping | Rules/Notes |
|---------------|------------|-------------|
| Company | BBPRXR.BXCONO | Read-only; passed from list screen |
| Xref Set | BBPRXR.BXXSET | Read-only; passed from list screen |
| Product X-Ref Code | BBPRXR.BXPXRC | Read-only; passed from list screen |
| Product Code | BBPRXR.BXPROD | Read-only display |
| Container Code | BBPRXR.BXCNTR | Read-only display |
| Quantity Type | BBPRXR.BXQTTY | Read-only display |
| Delete Flag | BBPRXR.BXDEL | [DB MAPPING TBD] — set to 'D' on delete confirmation; cleared to blank on reactivation |

---

### Notes

- Deleted entries (BBPRXR.BXDEL = 'D') are soft deletes; no records are physically removed from BBPRXR. Records can be reactivated at any time using option 4 (Delete/Reactivate) on a deleted row.
- The Include/Exclude Deleted toggle button dynamically changes its label between "Include Deleted" and "Exclude Deleted". Deleted rows are shown in blue when included.
- The grid supports a fold/truncate view toggle that shows or hides an extended detail line per row. The default display is folded (expanded).
- The grid loads 28 records per page; scrolling down appends the next 28 records.
- The Create action can be initiated two ways: (1) selecting option 1 next to an existing or new row in the grid, or (2) via direct access by entering the option code and key values (Xref Set + Product X-Ref Code) directly in the filter header area. Direct access requires both key fields to be populated (BV002).
- Screen 2 (Cross-Reference Detail Form) and Screen 3 (Delete/Reactivate Confirmation) are implemented by separate programs BB935 and BB9354 respectively. Full detail screen specifications belong in their own BRDs. The data mappings above are derived from pseudocode and screenshots in this BRD.
- The program supports two file environments at launch: G-group (live production files) and Z-group (test files). This is transparent to end users.

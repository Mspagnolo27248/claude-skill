# Ship To Add/Update

**Gherkin Style**

**User Story**
As an Operations User, I want to add, update, delete, and reactivate customer ship-to records so that accurate shipping destinations are maintained for order fulfillment, billing, and logistics operations.

---

### Pre-conditions

- User has access to the Ship-To Master File Maintenance function
- Company record exists in `BICONT`
- Customer record exists and is active in `ARCUST` (`ARCUST.ARDEL` ≠ `'D'`)
- For Update/Delete/Reactivate: Ship-To record exists in `SHIPTO` with matching `CSCO` + `CSCUST` + `CSSHIP`
- For Entry Mode: Ship-To number entered does not already exist in `SHIPTO` for the given Company + Customer

---

### Post-conditions

- **Add**: New record written to `SHIPTO` with `CSDEL` = blank (active); snapshot written to `SHIPTHS`
- **Update**: `SHIPTO` record updated with all changed fields; snapshot written to `SHIPTHS`
- **Delete**: `SHIPTO.CSDEL` set to `'D'`; associated `ARCUPR` records set to `CPDEL = 'D'`; snapshots written to `SHIPTHS` and `ARCUPHS`
- **Reactivate**: `SHIPTO.CSDEL` set to `'A'`; associated `ARCUPR` records cleared of delete flag; snapshots written to `SHIPTHS` and `ARCUPHS`
- `ARCUPR` product cross-reference records created, updated, or logically deleted per product code entries on Screen 3
- Accessorial records in `GBBSHSA` added or updated via BI9005 call

---

### UI Screens & Acceptance Criteria

> *Note: Screen names are functional; Figma wireframe names may differ. Update screen names once wireframes are confirmed. [FIGMA PENDING]*

---

#### Screen 1: Ship-To Key Entry Screen

**Components**
- Key Entry Form (reference Data Mappings section)

**Happy Path — Update Mode**
Scenario: User retrieves existing ship-to record for update

- **Given** the user activates Update Mode
- **When** the Key Entry screen loads
- **Then** the Company, Customer Number, and Ship-To Number fields are editable and blank
- **When** the user enters a valid Company, Customer Number, and Ship-To Number and submits
- **Then** the system validates the customer exists and is active in `ARCUST` (BV003)
- **And** the system retrieves the matching `SHIPTO` record
- **And** all ship-to fields populate on the Detail screen
- **And** the user is navigated to Screen 2: Ship-To Detail

**Happy Path — Entry Mode**
Scenario: User initiates a new ship-to record

- **Given** the user activates Entry Mode
- **When** the user enters a valid Company, Customer Number, and a Ship-To Number not yet in `SHIPTO`
- **Then** the system validates the customer exists and is active in `ARCUST` (BV003)
- **And** the system confirms the Ship-To number is not already in use for that Company + Customer (BV004)
- **And** the user is navigated to Screen 2 with all fields blank and defaults applied (BC001, BC002)

**Alternative Path 1A: Reserved Ship-To Number 999**
Scenario: User enters ship-to number 999

- **Given** the user is on the Key Entry screen
- **When** the user enters Ship-To Number = `999`
- **Then** the system displays error: "SHIPTO # 999 MAY NOT BE USED" (BV001)
- **And** the user remains on Screen 1

**Alternative Path 1B: Invalid Ship-To Number 0**
Scenario: User enters ship-to number 0

- **Given** the user is on the Key Entry screen
- **When** the user enters Ship-To Number = `0`
- **Then** the system displays error: "INVALID SHIP TO NUMBER" (BV002)
- **And** the user remains on Screen 1

**Alternative Path 1C: Invalid or Deleted Customer**
Scenario: Customer does not exist or is logically deleted

- **Given** the user enters a Customer Number
- **When** the customer is not found in `ARCUST` or `ARCUST.ARDEL = 'D'`
- **Then** the system displays error: "INVALID CUSTOMER NUMBER" (BV003)
- **And** the user remains on Screen 1

**Alternative Path 1D: Duplicate Ship-To in Entry Mode**
Scenario: Entered ship-to already exists

- **Given** the user is in Entry Mode
- **When** the entered Ship-To Number already exists in `SHIPTO` for that Company + Customer
- **Then** the system displays error: "SHIP TO # IS ALREADY USED" (BV004)
- **And** the user remains on Screen 1

**Alternative Path 1E: Delete Active Ship-To**
Scenario: User requests logical deletion of an active ship-to

- **Given** the user has retrieved an active ship-to record (Update Mode)
- **When** the user selects the Delete action
- **And** no active orders exist in `BBORDH` for this Ship-To (BV015)
- **And** no sales history exists in `SA5SHU` for this Ship-To (BV016)
- **Then** the system sets `SHIPTO.CSDEL = 'D'` (BC004)
- **And** associated `ARCUPR` records are logically deleted (`CPDEL = 'D'`)
- **And** snapshots are written to `SHIPTHS` and `ARCUPHS`
- **And** confirmation message displays: "PREVIOUS SHIP TO WAS DELETED"

**Alternative Path 1F: Delete Blocked by Transactional History**
Scenario: Deletion prevented due to existing orders or sales history

- **Given** the user requests deletion of a ship-to
- **When** active orders exist in `BBORDH` or sales history exists in `SA5SHU` for this Ship-To
- **Then** the system displays error: "HISTORY EXISTS....CANNOT DELETE" (BV015/BV016)
- **And** the record is not modified

**Alternative Path 1G: Reactivate a Deleted Ship-To**
Scenario: User reactivates a previously deleted ship-to

- **Given** the user has retrieved a ship-to record where `SHIPTO.CSDEL = 'D'`
- **When** the user selects the Reactivate action
- **Then** the system sets `SHIPTO.CSDEL = 'A'` (BC005)
- **And** associated `ARCUPR` records are reactivated (delete flag cleared)
- **And** snapshots are written to `SHIPTHS` and `ARCUPHS`
- **And** confirmation message displays: "PREVIOUS SHIP TO WAS REACTIVATED"

---

#### Screen 2: Ship-To Detail Screen

**Components**
- Identity & Address Form (reference Data Mappings section)
- Shipping Configuration Form (reference Data Mappings section)
- Billing Configuration Form (reference Data Mappings section)
- Railroad / Transit Info Form (reference Data Mappings section)

**Happy Path**
Scenario: User completes and saves ship-to detail

- **Given** the user has arrived on the Ship-To Detail screen from Screen 1
- **When** the user reviews or enters Name, Address lines 1–4, City, State, Zip, Country Code
- **And** enters or confirms FOB Code (defaults to `'O'`), Export flag, Customer-Owned Product flag, Alt Product Description flag (defaults to `'N'`) (BC001, BC002)
- **And** optionally enters Routing Code, Default Location, Railroad Free Days, Max Weight, Service Fee flag, Miles
- **And** optionally enters Billed Customer Number and Billed Customer Ship-To
- **And** optionally enters Blanket Ship-To PO Number, Auto Receipt Company, Latitude, Longitude
- **And** optionally enters Transit and Destination Location/Tank fields
- **When** the user submits
- **Then** cross-entity validations pass: Country Code (BV005), FOB Code (BV008), Default Location (BV009), Routing Code (BV011), Billed Customer (BV013), Billed Customer Ship-To (BV014)
- **And** the user is navigated to Screen 3: Product Codes

---

#### Screen 3: Product Codes Screen

**Components**
- Product Code Grid (reference Data Mappings section)

**Happy Path**
Scenario: User assigns product codes to the ship-to location

- **Given** the user has passed Screen 2 validations and is on Screen 3
- **When** the user enters up to 24 product codes in the product code fields
- **Then** each entered product code is validated against `GSPROD` for the current company (BV012)
- **And** product descriptions populate from `GSPROD.TPDESC`
- **And** the user submits to proceed to Screen 4
- **Then** corresponding `ARCUPR` records are created or updated linking the product to the ship-to

---

#### Screen 4: Marks, Accessorials & Additional Info Screen

**Components**
- Marks and Routing Fields (reference Data Mappings section)
- Accessorials Grid via BI9005 sub-screen (reference Data Mappings section)

**Happy Path**
Scenario: User saves supplemental shipping marks and accessorials

- **Given** the user has passed Screens 1–3
- **When** the user optionally enters Order Marks, Invoice Marks, Dispatch Info, Bill of Lading Marks, Freight Bill Name/Address, and Carrier ID
- **And** optionally adds or modifies accessorial records via the Accessorials sub-screen (BI9005)
- **When** the user confirms
- **Then** the `SHIPTO` record is written (add) or updated with all fields from Screens 2–4
- **And** a history snapshot is written to `SHIPTHS` (BC003)
- **And** `ARCUPR` records are written or updated and a snapshot is written to `ARCUPHS` (BC003)
- **And** accessorial records for Ship-To type (`'ST'`) are written to `GBBSHSA`
- **And** the user is returned to the Key Entry screen

**Alternative Path 4A: Add New Accessorial Record**
Scenario: User adds a new accessorial charge in BI9005

- **Given** the user is in the Accessorials sub-screen in Maintenance Mode
- **When** the user enters a valid Record Code (BV018), Quantity, Total Cost, and processing flags
- **And** leaves the Record ID as zero
- **Then** the system auto-generates the next Record ID (last existing `GBBSHSA.BARCID` + 10; starts at 10 if none exist) (BC006)
- **And** the description auto-populates from `GSTABL.TBDESC` if the description field is blank
- **And** blank processing flag values are saved as `'N'`
- **And** the record is written to `GBBSHSA`

**Alternative Path 4B: Delete Accessorial Record**
Scenario: User logically deletes an existing accessorial record

- **Given** an active accessorial record exists in `GBBSHSA`
- **When** the user selects the delete action and confirms
- **Then** `GBBSHSA.BADEL` is set to `'D'`
- **And** the record remains visible when Display Deleted = `'Y'` but is hidden by default

**Alternative Path 4C: Reactivate Deleted Accessorial Record**
Scenario: User reactivates a deleted accessorial record

- **Given** a deleted accessorial record exists (`GBBSHSA.BADEL = 'D'`)
- **When** the user selects the reactivate action and confirms
- **Then** `GBBSHSA.BADEL` is cleared to blank
- **And** the record appears as active in the grid

---

### Business Rules

| Rule ID | Name | Description |
|---------|------|-------------|
| BV001 | Reserved Ship-To 999 | `SHIPTO.CSSHIP = 999` is reserved and may not be used as a new Ship-To number |
| BV002 | Invalid Ship-To Zero | `SHIPTO.CSSHIP = 0` is invalid |
| BV003 | Customer Must Be Active | Customer must exist in `ARCUST` with matching `ARCO` + `ARCUSN` and `ARCUST.ARDEL` ≠ `'D'` |
| BV004 | Ship-To Number Uniqueness | In Entry Mode, the combination `CSCO` + `CSCUST` + `CSSHIP` must not already exist in `SHIPTO` |
| BV005 | Country Code Validation | `SHIPTO.CSCTY` must exist in `GSTABL` with `TBYTPE = 'CNTRY '` |
| BV008 | FOB Code Validation | `SHIPTO.CSFOB` must be `'O'` (Origin), `'D'` (Destination), or `'T'` (Origin/Tax) |
| BV009 | Default Location Validation | `SHIPTO.CSDLOC` (if non-blank) must exist in `INLOC` with matching `ILCO` + `ILLOC` |
| BV011 | Routing Code Validation | `SHIPTO.CSROUT` (if non-zero) must exist in `TRRTCD` with matching `TRCO` + `TRCODE` |
| BV012 | Product Code Validation | Each non-blank product code in `CSPR01`–`CSPR24` must exist in `GSPROD` with matching `TPCONO` + `TPPROD` |
| BV013 | Billed Customer Validation | `SHIPTO.CSBCUS` (if non-zero) must exist in `ARCUST` with matching `ARCO` + `ARCUSN` |
| BV014 | Billed Customer Ship-To Validation | `SHIPTO.CSBCSH` (if non-zero) must exist in `SHIPT2` with matching `CSCO` + `CSCUST` + `CSSHIP` |
| BV015 | Deletion Blocked by Active Orders | Ship-To cannot be deleted if active orders exist in `BBORDH` for matching `BOCO` + `BOCUST` + `BOSHIP` |
| BV016 | Deletion Blocked by Sales History | Ship-To cannot be deleted if sales history exists in `SA5SHU` for matching `SHCO` + `SHCUST` + `SHSHIP` |
| BV018 | Accessorial Record Code Validation | `GBBSHSA.BARCCD` must exist in `GSTABL` with `TBYTPE = 'ORACCS'`; description auto-populated from `GSTABL.TBDESC` when blank |
| BC001 | FOB Default | `SHIPTO.CSFOB` defaults to `'O'` when left blank on entry |
| BC002 | Alt Product Desc Default | `SHIPTO.CSALTO` defaults to `'N'` when left blank on entry |
| BC003 | History Logging on Every Change | Any add, update, delete, or reactivate action writes a full snapshot of the `SHIPTO` record to `SHIPTHS` (including `CHCHD8`, `CHCHTM`, `CHUSER`, `CHWSID`) and of `ARCUPR` records to `ARCUPHS` |
| BC004 | Logical Delete Only | Delete sets `SHIPTO.CSDEL = 'D'` and `ARCUPR.CPDEL = 'D'`; no rows are physically removed |
| BC005 | Reactivation Restores Active Status | Reactivate sets `SHIPTO.CSDEL = 'A'` and clears `ARCUPR.CPDEL` to blank |
| BC006 | Accessorial Auto-Sequence | When `GBBSHSA.BARCID` = 0 in Create Mode, system assigns next ID = last existing `BARCID` + 10 (starts at 10 when no records exist) |

---

#### Integration Points (Internal)

| Integration | Description | Direction |
|-------------|-------------|-----------|
| Customer Master (`ARCUST`) | Validates customer existence and active status; retrieves customer name and note code at key entry | Inbound (read) |
| Ship-To Master (`SHIPTO`) | Primary file for add, update, delete, and reactivate of ship-to records | Bidirectional |
| Ship-To Master Alias (`SHIPT2`) | Read-only alias of `SHIPTO`; used to validate Billed Customer Ship-To combinations | Inbound (read) |
| Customer/Product Cross-Reference (`ARCUPR`) | Maintains product-to-ship-to links; records added, updated, or logically deleted in sync with ship-to changes | Bidirectional |
| General System Table (`GSTABL`) | Validates Country Code (type `'CNTRY '`) and Accessorial Record Codes (type `'ORACCS'`); provides descriptions | Inbound (read) |
| Product Master (`GSPROD`) | Validates product codes assigned to the ship-to; provides product descriptions for display | Inbound (read) |
| Inventory Location File (`INLOC`) | Validates default inventory location entered on Ship-To Detail screen | Inbound (read) |
| Routing Code File (`TRRTCD`) | Validates routing code entered on Ship-To Detail screen | Inbound (read) |
| Company Control File (`BICONT`) | Reads `BCINST` flag to determine billing display header (net vs. gross) on Screen 3 | Inbound (read) |
| Order Header (`BBORDH`) | Checked during delete to ensure no active orders reference the ship-to | Inbound (read) |
| Sales History (`SA5SHU`) | Checked during delete to ensure no sales history references the ship-to | Inbound (read) |
| Ship-To History (`SHIPTHS`) | Receives snapshot of `SHIPTO` record on every change event for audit trail | Outbound (write) |
| Customer/Product History (`ARCUPHS`) | Receives snapshot of `ARCUPR` records on every change event for audit trail | Outbound (write) |
| Ship-To Accessorials (`GBBSHSA`) | Accessorial charges linked to this ship-to; maintained via BI9005 sub-program | Bidirectional |
| Address Maintenance Program (`BI9002R`) | Called from Screen 2 to manage extended address data for the ship-to | Outbound (call) |
| Accessorial/Marks Maintenance Program (`BI9005`) | Called from Screen 4 to manage accessorial charges and shipping marks | Outbound (call) |
| Ship-To History Inquiry Program (`GB730P`) | Called to display audit history for `SHIPTO` and `ARCUPR` records | Outbound (call) |

#### Integration Points (External)

| Integration | Description | Direction |
|-------------|-------------|-----------|
| None | No external integrations defined for this use case. | N/A |

---

### Data Mappings for Components

#### Screen 1: Ship-To Key Entry Screen — Key Entry Form

**Screen**: Ship-To Key Entry Screen
**Component**: Key Entry Form

| UI Field Name | DB Mapping | Rules/Notes |
|---------------|------------|-------------|
| Company | `SHIPTO.CSCO` | required |
| Customer Number | `SHIPTO.CSCUST` | required |
| Ship-To Number | `SHIPTO.CSSHIP` | required; 1–998 only (0 invalid per BV002; 999 reserved per BV001) |
| Customer Name (display only) | `ARCUST.ARNAME` | read-only; retrieved on lookup |

---

#### Screen 2: Ship-To Detail Screen — Identity & Address Form

**Screen**: Ship-To Detail Screen
**Component**: Identity & Address Form

| UI Field Name | DB Mapping | Rules/Notes |
|---------------|------------|-------------|
| Ship-To Name | `SHIPTO.CSNAME` | Char 30 |
| Address Line 1 | `SHIPTO.CSADR1` | Char 30 |
| Address Line 2 | `SHIPTO.CSADR2` | optional; Char 30 |
| Address Line 3 | `SHIPTO.CSADR3` | optional; Char 30 |
| Address Line 4 | `SHIPTO.CSADR4` | optional; Char 30 |
| City | `SHIPTO.CSCTST` | Char 30 |
| State | `SHIPTO.CSSTAT` | Char 2 |
| Zip Code | `SHIPTO.CSZIP5` | Numeric 5 |
| Zip+4 | `SHIPTO.CSZIP9` | optional; Numeric 4 |
| Zip Postal Code | `SHIPTO.CSCSZP` | optional; Char 15 |
| Country Code | `SHIPTO.CSCTY` | validated against `GSTABL` type `'CNTRY '` (BV005) |
| Country Name (display only) | `GSTABL.TBDS30` | read-only; auto-populated on country code lookup |
| Customers Ship-To ID | `SHIPTO.CSCSID` | optional; Char 9 |
| Facility / Batch # | `SHIPTO.CSFCCD` | optional; Char 18 |
| Note Status | `SHIPTO.CSNOTE` | optional; Char 6 |

---

#### Screen 2: Ship-To Detail Screen — Shipping Configuration Form

**Screen**: Ship-To Detail Screen
**Component**: Shipping Configuration Form

| UI Field Name | DB Mapping | Rules/Notes |
|---------------|------------|-------------|
| FOB Code | `SHIPTO.CSFOB` | O / D / T; default `'O'` (BV008) |
| Export | `SHIPTO.CSEXPO` | Y / N / blank; default `'N'` |
| Ship Cust Owned Product Only | `SHIPTO.CSCOON` | Y / N / blank; default `'N'` |
| Use Alt Product Description Only on BOL | `SHIPTO.CSALTO` | Y / N; default `'N'` |
| Default Location | `SHIPTO.CSDLOC` | optional; validated against `INLOC` (BV009) |
| Routing Code | `SHIPTO.CSROUT` | optional (0 = no code); validated against `TRRTCD` (BV011) |
| Railroad Free Days | `SHIPTO.CSRDAY` | optional; Numeric 3; max 99 |
| RC Max Weight | `SHIPTO.CSRCMX` | optional; Decimal 7 |
| Miles (Freight) | `SHIPTO.CSMILS` | optional; Decimal 5 |
| Service Fee Required | `SHIPTO.CSSVFE` | Y / N / blank; optional |
| In Transit Location | `SHIPTO.SAITLO` | optional; Char 3 |
| In Transit Tank | `SHIPTO.SAITTK` | optional; Char 4 |
| Destination Location | `SHIPTO.SADTLO` | optional; Char 3 |
| Destination Tank | `SHIPTO.SADTTK` | optional; Char 4 |
| Longitude | `SHIPTO.CSLONG` | optional; Char 13 |
| Latitude | `SHIPTO.CSLATT` | optional; Char 13 |
| Blanket Ship-To PO # | `SHIPTO.CSSBKP` | optional; Char 15 |

---

#### Screen 2: Ship-To Detail Screen — Billing Configuration Form

**Screen**: Ship-To Detail Screen
**Component**: Billing Configuration Form

| UI Field Name | DB Mapping | Rules/Notes |
|---------------|------------|-------------|
| Auto Receipt Company | `SHIPTO.CSRRCO` | optional; Numeric 2 |
| Billed Customer Number | `SHIPTO.CSBCUS` | optional; validated against `ARCUST` (BV013) |
| Billed Customer Ship-To | `SHIPTO.CSBCSH` | optional; validated against `SHIPT2` (BV014) |
| Billed Customer Memo Customer Number | `SHIPTO.CSBMCU` | optional; Char 10 |

---

#### Screen 3: Product Codes Screen — Product Code Grid

**Screen**: Product Codes Screen
**Component**: Product Code Grid

| UI Field Name | DB Mapping | Rules/Notes |
|---------------|------------|-------------|
| Product Code 1–24 | `SHIPTO.CSPR01`–`SHIPTO.CSPR24` | optional; Char 4 each; validated against `GSPROD` (BV012) |
| Product Description (display only) | `GSPROD.TPDESC` | read-only; auto-populated on code validation |
| X-Ref: Company | `ARCUPR.CPCONO` | Numeric 2 |
| X-Ref: Customer | `ARCUPR.CPCUST` | Numeric 6 |
| X-Ref: Ship-To | `ARCUPR.CPSHIP` | Numeric 3 |
| X-Ref: Product Code | `ARCUPR.CPPROD` | Char 4 |
| Gals to Bill | `ARCUPR.CPGLCD` | N = Net / G = Gross |
| Customer Product Description | `ARCUPR.CPCPDS` | optional; Char 30 |
| Freight Code | `ARCUPR.CPFRCD` | optional; Char 1 |
| Separate Freight | `ARCUPR.CPSFRT` | Y / N; optional |
| Calc Freight | `ARCUPR.CPCAFR` | Y / N; optional |
| Container Type | `ARCUPR.CPCNTY` | optional; Char 1 |

---

#### Screen 4: Marks, Accessorials & Additional Info — Marks and Routing Fields

**Screen**: Marks, Accessorials & Additional Info
**Component**: Marks and Routing Fields

| UI Field Name | DB Mapping | Rules/Notes |
|---------------|------------|-------------|
| Carrier ID | `SHIPTO.CSCSID` | optional; Char 9 |
| Routing Code | `SHIPTO.CSROUT` | optional; validated against `TRRTCD` (BV011) |
| Order Marks 1 | `SHIPTO.CSOMK1` | optional; Char 60 |
| Order Marks 2 | `SHIPTO.CSOMK2` | optional; Char 60 |
| Order Marks 3 | `SHIPTO.CSOMK3` | optional; Char 60 |
| Order Marks 4 | `SHIPTO.CSOMK4` | optional; Char 60 |
| Invoice Marks 1 | `SHIPTO.CSIMK1` | optional; Char 60 |
| Invoice Marks 2 | `SHIPTO.CSIMK2` | optional; Char 60 |
| Dispatch Info 1 | `SHIPTO.CSDSP1` | optional; Char 60 |
| Dispatch Info 2 | `SHIPTO.CSDSP2` | optional; Char 60 |
| Dispatch Info 3 | `SHIPTO.CSDSP3` | optional; Char 60 |
| Dispatch Info 4 | `SHIPTO.CSDSP4` | optional; Char 60 |
| Bill of Lading Marks 1 | `SHIPTO.CSBMK1` | optional; Char 60 |
| Bill of Lading Marks 2 | `SHIPTO.CSBMK2` | optional; Char 60 |
| Bill of Lading Marks 3 | `SHIPTO.CSBMK3` | optional; Char 60 |
| Bill of Lading Marks 4 | `SHIPTO.CSBMK4` | optional; Char 60 |
| Freight Bill Name | `SHIPTO.CSFRNM` | optional; Char 30 |
| Freight Bill Address 1 | `SHIPTO.CSFRA1` | optional; Char 30 |
| Freight Bill Address 2 | `SHIPTO.CSFRA2` | optional; Char 30 |
| Freight Bill Address 3 | `SHIPTO.CSFRA3` | optional; Char 30 |

---

#### Screen 4: Marks, Accessorials & Additional Info — Accessorials Grid (via BI9005, type `'ST'`)

**Screen**: Marks, Accessorials & Additional Info
**Component**: Accessorials Grid

| UI Field Name | DB Mapping | Rules/Notes |
|---------------|------------|-------------|
| Record ID (sequence) | `GBBSHSA.BARCID` | 0 triggers auto-assign on create (BC006); read-only after creation |
| Record Type | `GBBSHSA.BARCTY` | set from `GSTABL.TBYTPE = 'ORACCS'`; read-only |
| Record Code | `GBBSHSA.BARCCD` | required; validated against `GSTABL` type `'ORACCS'` (BV018) |
| Description | `GBBSHSA.BADESC` | auto-populated from `GSTABL.TBDESC` when blank; editable |
| Quantity | `GBBSHSA.BAQTY` | optional; Numeric 3 |
| Total Cost | `GBBSHSA.BATCST` | optional; Numeric 9 scale 2 |
| Print on Pick | `GBBSHSA.BAPICK` | Y / N / blank; blank saved as `'N'` |
| Print on BOL | `GBBSHSA.BABOL` | Y / N / blank; blank saved as `'N'` |
| Print on Invoice | `GBBSHSA.BAINV` | Y / N / blank; blank saved as `'N'` |
| Freight Accessorial | `GBBSHSA.BAACCS` | Y / N; optional |
| Dispatch Print | `GBBSHSA.BADSPH` | Y / N / blank; blank saved as `'N'` |
| Delete Flag (display only) | `GBBSHSA.BADEL` | `'D'` = deleted; blank = active; read-only |

---

### Notes

- Ship-To Number `999` is permanently reserved system-wide and must never be entered as a new Ship-To, even if no record for it currently exists.
- **Single Ship-To Mode**: When the program is invoked with a specific Ship-To passed via the Local Data Area (`UDS.l$ship`), the user is locked to that record and cannot navigate to other ship-to numbers.
- Extended address data beyond the four basic address lines is maintained via external program `BI9002R`. Fields maintained there are not directly editable within the main Ship-To screens.
- The Accessorials sub-screen (BI9005) supports four file contexts: `'ST'` (Ship-To), `'OR'` (Order), `'RC'` (Railcar billing), `'IN'` (Railcar invoice). Only the `'ST'` context applies here; the remaining contexts are invoked from other programs.
- `ARCUPR` records are managed in parallel with `SHIPTO` changes: product codes entered on Screen 3 create or update `ARCUPR` rows; deleting a ship-to logically deletes all linked `ARCUPR` rows; reactivating a ship-to restores them.
- History audit stamps written to `SHIPTHS` include: `CHCHD8` (change date, Numeric 8), `CHCHTM` (change time, Numeric 6), `CHUSER` (user ID, Char 8), `CHWSID` (workstation ID, Char 5). Same stamps apply to `ARCUPHS`.
- Default values on form clear: Country = `'USA'`, Export = `'N'`, Customer-Owned Product = `'N'`.
- `SHIPTO` table includes 24 product code slots (`CSPR01`–`CSPR24`). `ARCUPR` is the normalized cross-reference and is the authoritative structure for product-to-ship-to linkage for downstream processes.
- [FIGMA PENDING] No wireframes were provided. All screen names and component labels are functionally derived from the BRD. Update this document once Figma frames are available.

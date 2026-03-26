# Ship-To Add/Update

**Gherkin Style**

**User Story**
As a Logistics Data Administrator, I want to add, update, delete, and reactivate customer ship-to location records so that shipment destinations are accurately maintained for order processing, billing, and freight management.

---

### Pre-conditions

- User has Ship-To Maintenance access
- Company record exists in BICONT
- Target customer record exists and is active in ARCUST (ARCUST.ARDEL ≠ 'D')
- For Update/Delete/Reactivate: Ship-To record exists in SHIPTO for the given Company + Customer + Ship-To key

### Post-conditions

**Add:**
- New record written to SHIPTO with SHIPTO.CSDEL = blank (active)
- ARCUPR product cross-reference records written for each assigned product
- Snapshot written to SHIPTHS (SHIPTHS.CHCHD8, SHIPTHS.CHCHTM, SHIPTHS.CHUSER, SHIPTHS.CHWSID populated)
- ARCUPHS history record written for each ARCUPR entry

**Update:**
- SHIPTO record updated in place
- SHIPTHS snapshot inserted with updated values and audit stamp
- Affected ARCUPR records updated; ARCUPHS history records inserted

**Delete:**
- SHIPTO.CSDEL set to 'D' (logical delete — record is not physically removed)
- ARCUPR.CPDEL set to 'D' for all related product cross-reference records
- SHIPTHS and ARCUPHS snapshots inserted

**Reactivate:**
- SHIPTO.CSDEL set to 'A' (active)
- ARCUPR.CPDEL cleared for all related product records
- SHIPTHS and ARCUPHS snapshots inserted

---

### UI Screens & Acceptance Criteria

> *Note: Screen names are functional; Figma wireframe names may differ. Update screen names once wireframes are confirmed.*

---

#### Screen 1: Ship-To Lookup

**Components**
- Lookup Form (reference Data Mappings section)

**Happy Path — Entry Mode (Add New Ship-To)**
Scenario: User initiates addition of a new ship-to record

- **Given** the user navigates to Ship-To Maintenance and selects Entry Mode
- **When** the Ship-To Lookup screen loads
- **Then** the Company, Customer Number, and Ship-To Number fields are editable
- **When** the user enters a valid Customer Number and a Ship-To Number that does not yet exist for that customer
- **And** clicks Continue
- **Then** the system validates the customer exists and is active in ARCUST (BV001)
- **And** the system confirms no existing SHIPTO record exists for that Company + Customer + Ship-To key (BV002)
- **And** the system navigates to the Ship-To Detail Form with blank fields

**Happy Path — Update Mode (Edit Existing Ship-To)**
Scenario: User retrieves an existing ship-to for editing

- **Given** the user selects Update Mode on the Ship-To Lookup screen
- **When** the user enters a valid Customer Number and Ship-To Number that already exists
- **And** clicks Continue
- **Then** the system validates the customer exists and is active in ARCUST (BV001)
- **And** loads the existing SHIPTO record into the Ship-To Detail Form
- **And** navigates to the Ship-To Detail Form with all fields pre-populated

**Alternative Path 1A: Single Ship-To Mode**
Scenario: Program launched with a pre-assigned ship-to context

- **Given** the program is launched with Company, Customer, and Ship-To Number passed in via system configuration
- **When** the Ship-To Lookup screen loads
- **Then** Company, Customer Number, and Ship-To Number are pre-populated and locked
- **And** the user cannot navigate to a different ship-to record for the duration of the session
- **And** the system proceeds directly to load the assigned ship-to record

---

#### Screen 2: Ship-To Detail Form

**Components**
- Identity & Address section (reference Data Mappings section)
- Shipping Configuration section (reference Data Mappings section)
- Billing section (reference Data Mappings section)

**Happy Path**
Scenario: User completes and saves ship-to details

- **Given** the user is on the Ship-To Detail Form in Entry or Update Mode
- **When** the user fills in Name, Address, City, State, Zip, Country Code, and desired configuration flags
- **Then** the system validates the Country Code exists in GSTABL (type = 'CNTRY ') (BV007)
- **And** validates Default Location against INLOC if entered (BV011)
- **And** validates Routing Code against TRRTCD if non-zero (BV012)
- **And** validates each Product Code entered against GSPROD if non-blank (BV008)
- **And** validates Billed Customer Number against ARCUST if non-zero (BV009)
- **And** validates Billed Customer Ship-To against SHIPTO if non-zero (BV010)
- **And** defaults FOB Code to 'O' (Origin) if left blank (BV013)
- **When** all validations pass and the user clicks Continue
- **Then** the system navigates to the Product Assignment screen

**Alternative Path 2A: Delete Ship-To**
Scenario: User deletes a ship-to with no blocking history

- **Given** the user is viewing an existing active ship-to record in Update Mode
- **When** the user clicks Delete
- **Then** the system checks for active open orders in BBORDH for this Company + Customer + Ship-To key (BV005)
- **And** checks for sales history in SA5SHU for the same key (BV005)
- **And** if neither is found, sets SHIPTO.CSDEL = 'D' and ARCUPR.CPDEL = 'D' for all related products (BV006)
- **And** writes snapshots to SHIPTHS and ARCUPHS
- **And** displays confirmation: "PREVIOUS SHIP TO WAS DELETED"
- **And** returns to the Ship-To Lookup screen

**Alternative Path 2B: Delete Blocked by History**
Scenario: Delete is prevented due to existing orders or sales history

- **Given** the user attempts to delete an existing ship-to record
- **When** the system finds active orders in BBORDH or sales history in SA5SHU for that ship-to
- **Then** an error displays: "HISTORY EXISTS....CANNOT DELETE"
- **And** the ship-to record is not modified
- **And** the user remains on the Ship-To Detail Form

**Alternative Path 2C: Reactivate Deleted Ship-To**
Scenario: User reactivates a previously deleted ship-to

- **Given** the user retrieves a ship-to record where SHIPTO.CSDEL = 'D'
- **When** the user clicks Reactivate
- **Then** the system sets SHIPTO.CSDEL = 'A' and clears ARCUPR.CPDEL for all related product records
- **And** writes snapshots to SHIPTHS and ARCUPHS
- **And** displays confirmation: "PREVIOUS SHIP TO WAS REACTIVATED"
- **And** returns to the Ship-To Lookup screen

---

#### Screen 3: Product Assignment

**Components**
- Product Assignment Grid (reference Data Mappings section)

**Happy Path**
Scenario: User assigns products to the ship-to location

- **Given** the user proceeds from the Ship-To Detail Form
- **When** the Product Assignment screen loads
- **Then** existing ARCUPR product cross-reference records for this Company + Customer + Ship-To are displayed in the grid
- **And** each row shows Product Code, Gals to Bill (N/G), Customer Product Description, Freight Code, Separate Freight, Calc Freight, and Container Type
- **When** the user adds, modifies, or removes product rows and clicks Continue
- **Then** the system validates each Product Code against GSPROD (BV008)
- **And** inserts, updates, or logically deletes ARCUPR records accordingly
- **And** writes ARCUPHS history records for each changed row
- **And** navigates to the Marks, Instructions & Accessorials screen

**Alternative Path 3A: No Products Assigned**
Scenario: Ship-to has no associated products

- **Given** no ARCUPR records exist for the current Company + Customer + Ship-To
- **When** the Product Assignment screen loads
- **Then** the grid displays empty with column headers visible
- **And** the user may proceed without adding products

---

#### Screen 4: Marks, Instructions & Accessorials

**Components**
- Marks & Instructions form (reference Data Mappings section)
- Accessorial Charges grid (reference Data Mappings section)

**Happy Path**
Scenario: User enters shipping marks, freight bill info, and accessorial charges

- **Given** the user proceeds from the Product Assignment screen
- **When** the Marks, Instructions & Accessorials screen loads
- **Then** existing Order Marks, Invoice Marks, Bill of Lading Marks, Dispatch Info, and Freight Bill address fields are pre-populated from SHIPTO if present
- **And** existing GBBSHSA accessorial records for this ship-to are displayed in the Accessorial Charges grid
- **When** the user completes desired marks/instructions fields and accessorial rows
- **And** clicks Save
- **Then** all mark and instruction fields are written back to SHIPTO (CSOMK1–4, CSIMK1–2, CSBMK1–4, CSDSP1–4, CSFRNM, CSFRA1–3)
- **And** added or modified GBBSHSA accessorial records are inserted or updated
- **And** the SHIPTO record is written (Insert for Entry Mode, Update for Update Mode)
- **And** SHIPTHS snapshot is inserted with current date, time, user, and workstation
- **And** a success confirmation is displayed and the user returns to the Ship-To Lookup screen

**Alternative Path 4A: Add New Accessorial Record**
Scenario: User adds a new accessorial charge row

- **Given** the user is on the Accessorial Charges grid in the Marks & Instructions screen
- **When** the user enters a new row with Record Code and Description
- **Then** the system validates the Record Code exists in GSTABL (type = 'ORACCS') (BV014)
- **And** if valid, auto-fills the Description from GSTABL.TBDESC if the description field is blank
- **And** if the Record ID is left as zero, the system auto-assigns the next sequence number (last existing + 10, starting at 10 if none exist) (BC015)
- **And** the record is saved to GBBSHSA on form save

**Alternative Path 4B: Delete Accessorial Record**
Scenario: User logically deletes an existing accessorial record

- **Given** an active accessorial row exists in the Accessorial Charges grid (GBBSHSA.BADEL = blank)
- **When** the user initiates deletion and confirms in the confirmation dialog
- **Then** the system sets GBBSHSA.BADEL = 'D' (logical delete — record is not physically removed)
- **And** displays confirmation: "Record has been deleted For Record Id: [ID]"
- **And** the row is hidden from the grid unless the user enables "Show Deleted" display

---

### Business Rules

| Rule ID | Name | Description |
|---------|------|-------------|
| BV001 | Customer Validation | The Customer Number must exist in ARCUST (keyed on ARCUST.ARCO + ARCUST.ARCUSN) and must not be logically deleted (ARCUST.ARDEL ≠ 'D'). Deleted customers cannot have ship-to records added or modified. |
| BV002 | Ship-To Uniqueness on Add | In Entry Mode, the system validates no existing SHIPTO record exists for the composite key SHIPTO.SHCO + SHIPTO.SHCUST + SHIPTO.SHSHIP. Duplicate ship-to numbers are rejected. |
| BV003 | Restricted Ship-To Numbers | Ship-To number 999 is reserved and may not be used for a new record. Ship-To number 0 is also invalid. |
| BV004 | Ship-To Not Found on Update | In Update Mode, if no SHIPTO record is found for the entered key, the system displays an error and remains on the Lookup screen. |
| BV005 | Referential Integrity on Delete | A ship-to cannot be logically deleted if active open orders exist in BBORDH (keyed on BOCO + BOCUST + BOSHIP) or sales history exists in SA5SHU (keyed on SHCO + SHCUST + SHSHIP). |
| BV006 | Logical Delete Only | Deletion sets SHIPTO.CSDEL = 'D' and ARCUPR.CPDEL = 'D'. Records are never physically removed. Reactivation sets SHIPTO.CSDEL = 'A' and clears ARCUPR.CPDEL. |
| BV007 | Country Code Validation | SHIPTO.CSCTY must exist in GSTABL (GSTABL.TBYTPE = 'CNTRY ', GSTABL.TBTBL = entered code). |
| BV008 | Product Code Validation | Each product code assigned to the ship-to must exist in GSPROD (keyed on GSPROD.TPCONO + GSPROD.TPPROD). |
| BV009 | Billed Customer Validation | If a Billed Customer Number is specified (SHIPTO.CSBCUS ≠ 0), it must exist as an active record in ARCUST (keyed on ARCUST.ARCO + ARCUST.ARCUSN). |
| BV010 | Billed Customer Ship-To Validation | If a Billed Customer Ship-To is specified (SHIPTO.CSBCSH ≠ 0), it must exist in SHIPTO (using alias SHIPT2, keyed on SHCO + SHCUST + SHSHIP) for the specified Billed Customer. |
| BV011 | Default Location Validation | If SHIPTO.CSDLOC is not blank, it must exist in INLOC (keyed on INLOC.ILCO + INLOC.ILLOC). |
| BV012 | Routing Code Validation | If SHIPTO.CSROUT is not zero, it must exist in TRRTCD (keyed on TRRTCD.TRCO + TRRTCD.TRCODE). |
| BV013 | FOB Code Constraint | SHIPTO.CSFOB must be 'O' (Origin), 'D' (Destination), or 'T' (Origin/Tax). Defaults to 'O' if left blank. |
| BV014 | Accessorial Record Code Validation | Accessorial record codes (GBBSHSA.BARCCD) must exist in GSTABL (GSTABL.TBYTPE = 'ORACCS'). Valid codes auto-populate GBBSHSA.BADESC from GSTABL.TBDESC if description is blank. |
| BC015 | Accessorial Sequence Auto-Increment | When a new accessorial record is added with Record ID = 0, the system assigns the next sequence by reading the last existing GBBSHSA record for the current Company + Customer + Ship-To key and adding 10. If no records exist, the sequence starts at 10. |
| BC016 | History Logging | Every add, update, logical delete, or reactivation writes a snapshot of the SHIPTO record to SHIPTHS (with SHIPTHS.CHCHD8, CHCHTM, CHUSER, CHWSID populated). Every ARCUPR change writes a snapshot to ARCUPHS (with ARCUPHS.AHCHD8, AHCHTM, AHUSER, AHWSID populated). |

---

#### Integration Points (Internal)

| Integration | Description | Direction |
|-------------|-------------|-----------|
| Ship-To Master (SHIPTO) | Primary record read on lookup; inserted on add, updated on save, and CSDEL flag set on delete/reactivate. | Bidirectional |
| Ship-To Master Alias (SHIPT2) | Read-only alias of SHIPTO used to validate Billed Customer Ship-To values. | Inbound (read) |
| Customer Master (ARCUST) | Validates customer existence and active status; retrieves customer note flags (ARNOTE) for display. | Inbound (read) |
| Customer/Product Cross-Reference (ARCUPR) | Maintains the product-to-ship-to linkage; records inserted, updated, or logically deleted as products are assigned or removed. | Bidirectional |
| General System Table (GSTABL) | Validates Country Code (TBYTPE = 'CNTRY ') and Accessorial Record Codes (TBYTPE = 'ORACCS'); provides descriptions. | Inbound (read) |
| Product Master (GSPROD) | Validates product codes and retrieves product descriptions for the Product Assignment screen. | Inbound (read) |
| Company Control File (BICONT) | Reads company control flag (BCINST) to determine billing header label on the Product Assignment screen. | Inbound (read) |
| Inventory Location File (INLOC) | Validates the Default Location field (SHIPTO.CSDLOC) for existence in the current company. | Inbound (read) |
| Routing Code File (TRRTCD) | Validates the Routing Code field (SHIPTO.CSROUT) for existence in the current company. | Inbound (read) |
| Order Header File (BBORDH) | Checked during delete to confirm no active open orders exist for this ship-to. | Inbound (read) |
| Sales History — Ship-To (SA5SHU) | Checked during delete to confirm no sales history exists for this ship-to. | Inbound (read) |
| Ship-To History (SHIPTHS) | Receives a snapshot of the SHIPTO record after every add, update, delete, or reactivate operation. | Outbound (write) |
| Customer/Product History (ARCUPHS) | Receives a snapshot of each ARCUPR record after every add, update, delete, or reactivate operation. | Outbound (write) |
| Ship-To Accessorials (GBBSHSA) | Stores accessorial charge records for the ship-to; maintained via the Accessorial Charges grid. | Bidirectional |
| Address Maintenance (BI9002R) | External module called after Ship-To Detail Form to maintain extended address fields beyond the base four address lines. | Outbound (call) |
| Product Maintenance (BI907AC) | External module called to display and maintain the ARCUPR product assignment grid for the ship-to. | Outbound (call) |
| Accessorial/Marks Maintenance (BI9005) | External module called to manage accessorial charges (GBBSHSA) and supplemental shipping marks for the ship-to. | Outbound (call) |
| History Inquiry (GB730P) | External module called to display SHIPTO or ARCUPR history records when the user requests history view. | Outbound (call) |

#### Integration Points (External)

| Integration | Description | Direction |
|-------------|-------------|-----------|
| None | No external system integrations are defined for this use case. | N/A |

---

### Data Mappings for Components

#### Screen 1: Ship-To Lookup — Lookup Form

**Screen**: Ship-To Lookup
**Component**: Lookup Form

| UI Field Name | DB Mapping | Rules/Notes |
|---------------|------------|-------------|
| Company | SHIPTO.CSCO | Read-only; defaults from system context; Numeric, 2 digits |
| Customer Number | SHIPTO.CSCUST | Required; Numeric, 6 digits |
| Ship-To Number | SHIPTO.CSSHIP | Required; Numeric, 3 digits; 0 and 999 are invalid (BV003) |

---

#### Screen 2: Ship-To Detail Form — Identity & Address

**Screen**: Ship-To Detail Form
**Component**: Identity & Address

| UI Field Name | DB Mapping | Rules/Notes |
|---------------|------------|-------------|
| Ship Name | SHIPTO.CSNAME | Text, 30 chars; optional |
| Address Line 1 | SHIPTO.CSADR1 | Text, 30 chars; optional |
| Address Line 2 | SHIPTO.CSADR2 | Text, 30 chars; optional |
| Address Line 3 | SHIPTO.CSADR3 | Text, 30 chars; optional |
| Address Line 4 | SHIPTO.CSADR4 | Text, 30 chars; optional |
| City | SHIPTO.CSCTST | Text, 30 chars; optional |
| State | SHIPTO.CSSTAT | Text, 2 chars; optional |
| Zip Code | SHIPTO.CSZIP5 | Numeric, 5 digits; optional |
| Zip +4 | SHIPTO.CSZIP9 | Numeric, 4 digits; optional |
| Zip / Postal Code | SHIPTO.CSCSZP | Text, 15 chars; optional |
| Country Code | SHIPTO.CSCTY | Text, 3 chars; validated against GSTABL (BV007) |
| Country Name | GSTABL.TBDS30 | Read-only; auto-populated from GSTABL on valid Country Code entry |
| Customers Ship-To ID | SHIPTO.CSCSID | Text, 9 chars; optional |
| Note Status | SHIPTO.CSNOTE | Text, 6 chars; optional |
| Facility / Batch # | SHIPTO.CSFCCD | Text, 18 chars; optional |

---

#### Screen 2: Ship-To Detail Form — Shipping Configuration

**Screen**: Ship-To Detail Form
**Component**: Shipping Configuration

| UI Field Name | DB Mapping | Rules/Notes |
|---------------|------------|-------------|
| Export | SHIPTO.CSEXPO | Y / N / blank; default 'N' |
| FOB Code | SHIPTO.CSFOB | O / D / T; default 'O' if blank (BV013) |
| Alt Prod Desc Only on BOL | SHIPTO.CSALTO | Y / N; default 'N' |
| Ship Cust Owned Product Only | SHIPTO.CSCOON | Y / N / blank; default 'N' |
| Miles | SHIPTO.CSMILS | Decimal, 5 digits; optional |
| Free Days (RR) | SHIPTO.CSRDAY | Numeric, 3 digits; max 99 |
| Max Weight (RC) | SHIPTO.CSRCMX | Decimal, 7 digits; optional |
| Service Fee Required | SHIPTO.CSSVFE | Text, 1 char; optional |
| Routing Code | SHIPTO.CSROUT | Numeric, 4 digits; validated against TRRTCD if non-zero (BV012) |
| Default Location | SHIPTO.CSDLOC | Text, 3 chars; validated against INLOC if non-blank (BV011) |
| Blanket Ship-To PO | SHIPTO.CSSBKP | Text, 15 chars; optional |
| In Transit Location | SHIPTO.SAITLO | Text, 3 chars; optional |
| In Transit Tank | SHIPTO.SAITTK | Text, 4 chars; optional |
| Destination Location | SHIPTO.SADTLO | Text, 3 chars; optional |
| Destination Tank | SHIPTO.SADTTK | Text, 4 chars; optional |
| Longitude | SHIPTO.CSLONG | Text, 13 chars; optional |
| Latitude | SHIPTO.CSLATT | Text, 13 chars; optional |

---

#### Screen 2: Ship-To Detail Form — Billing

**Screen**: Ship-To Detail Form
**Component**: Billing

| UI Field Name | DB Mapping | Rules/Notes |
|---------------|------------|-------------|
| Auto Receipt Company | SHIPTO.CSRRCO | Numeric, 2 digits; optional |
| Billed Customer Number | SHIPTO.CSBCUS | Numeric, 6 digits; validated against ARCUST if non-zero (BV009) |
| Billed Customer Ship-To | SHIPTO.CSBCSH | Numeric, 3 digits; validated against SHIPT2 if non-zero (BV010) |
| Billed Customer Memo Customer | SHIPTO.CSBMCU | Text, 10 chars; optional |

---

#### Screen 3: Product Assignment — Product Grid

**Screen**: Product Assignment
**Component**: Product Grid Row

| UI Field Name | DB Mapping | Rules/Notes |
|---------------|------------|-------------|
| Product Code | ARCUPR.CPPROD | Text, 4 chars; validated against GSPROD (BV008); composite key with Company + Customer + Ship-To |
| Gals to Bill (N=Net / G=Gross) | ARCUPR.CPGLCD | Text, 1 char; N / G / blank |
| Customer Product Description | ARCUPR.CPCPDS | Text, 30 chars; optional |
| Freight Code | ARCUPR.CPFRCD | Text, 1 char; optional |
| Separate Freight | ARCUPR.CPSFRT | Text, 1 char; Y / N / blank |
| Calc Freight | ARCUPR.CPCAFR | Text, 1 char; Y / N / blank |
| Container Type | ARCUPR.CPCNTY | Text, 1 char; optional |
| Product Description (display) | GSPROD.TPDESC | Read-only; auto-populated from GSPROD on valid Product Code |

---

#### Screen 4: Marks, Instructions & Accessorials — Marks & Instructions Form

**Screen**: Marks, Instructions & Accessorials
**Component**: Marks & Instructions Form

| UI Field Name | DB Mapping | Rules/Notes |
|---------------|------------|-------------|
| Carrier ID | SHIPTO.CSCSID | Text, 9 chars; optional |
| Routing Code | SHIPTO.CSROUT | Numeric, 4 digits; validated against TRRTCD if non-zero (BV012) |
| Order Marks 1 | SHIPTO.CSOMK1 | Text, 60 chars; optional |
| Order Marks 2 | SHIPTO.CSOMK2 | Text, 60 chars; optional |
| Order Marks 3 | SHIPTO.CSOMK3 | Text, 60 chars; optional |
| Order Marks 4 | SHIPTO.CSOMK4 | Text, 60 chars; optional |
| Invoice Marks 1 | SHIPTO.CSIMK1 | Text, 60 chars; optional |
| Invoice Marks 2 | SHIPTO.CSIMK2 | Text, 60 chars; optional |
| Bill of Lading Marks 1 | SHIPTO.CSBMK1 | Text, 60 chars; optional |
| Bill of Lading Marks 2 | SHIPTO.CSBMK2 | Text, 60 chars; optional |
| Bill of Lading Marks 3 | SHIPTO.CSBMK3 | Text, 60 chars; optional |
| Bill of Lading Marks 4 | SHIPTO.CSBMK4 | Text, 60 chars; optional |
| Dispatch Info 1 | SHIPTO.CSDSP1 | Text, 60 chars; optional |
| Dispatch Info 2 | SHIPTO.CSDSP2 | Text, 60 chars; optional |
| Dispatch Info 3 | SHIPTO.CSDSP3 | Text, 60 chars; optional |
| Dispatch Info 4 | SHIPTO.CSDSP4 | Text, 60 chars; optional |
| Freight Bill Name | SHIPTO.CSFRNM | Text, 30 chars; optional |
| Freight Bill Address 1 | SHIPTO.CSFRA1 | Text, 30 chars; optional |
| Freight Bill Address 2 | SHIPTO.CSFRA2 | Text, 30 chars; optional |
| Freight Bill Address 3 | SHIPTO.CSFRA3 | Text, 30 chars; optional |

---

#### Screen 4: Marks, Instructions & Accessorials — Accessorial Charges Grid

**Screen**: Marks, Instructions & Accessorials
**Component**: Accessorial Charges Grid Row

| UI Field Name | DB Mapping | Rules/Notes |
|---------------|------------|-------------|
| Record ID | GBBSHSA.BARCID | Numeric, 5 digits; auto-assigned if left 0 (BC015); composite key suffix |
| Record Type | GBBSHSA.BARCTY | Text, 6 chars; auto-populated as 'ORACCS' from GSTABL on valid Record Code |
| Record Code | GBBSHSA.BARCCD | Text, 6 chars; validated against GSTABL (TBYTPE = 'ORACCS') (BV014) |
| Description | GBBSHSA.BADESC | Text, 50 chars; auto-filled from GSTABL.TBDESC if blank and Record Code is valid |
| Quantity | GBBSHSA.BAQTY | Numeric, 3 digits; optional |
| Total Cost | GBBSHSA.BATCST | Numeric, 9 digits, 2 decimal; optional |
| Print on Pick | GBBSHSA.BAPICK | Y / N / blank; blank treated as 'N' on save |
| Print on BOL | GBBSHSA.BABOL | Y / N / blank; blank treated as 'N' on save |
| Print on Invoice | GBBSHSA.BAINV | Y / N / blank; blank treated as 'N' on save |
| Dispatch Print | GBBSHSA.BADSPH | Y / N / blank; blank treated as 'N' on save |
| Freight Accessorial | GBBSHSA.BAACCS | Text, 1 char; Y / N; optional |
| Delete Flag (display) | GBBSHSA.BADEL | Read-only indicator; 'D' = deleted; blank = active; deleted rows shown only when "Show Deleted" is enabled |

---

### Notes

- Ship-To history records (SHIPTHS) mirror the SHIPTO table structure with added audit columns: SHIPTHS.CHCHD8 (change date), SHIPTHS.CHCHTM (change time), SHIPTHS.CHUSER (change user), SHIPTHS.CHWSID (workstation). These are written at position offsets 2056–2079 in the history record via overlay.
- ARCUPHS mirrors ARCUPR with equivalent audit columns (AHCHD8, AHCHTM, AHUSER, AHWSID).
- The address maintenance module (BI9002R) manages extended address fields beyond the 4 standard lines. Fields maintained there are stored in SHIPTO filler/overlay buffers and are not mapped in the detail form above.
- SHIPTO records have filler blocks (CSF003 = 126 chars, CSF004 = 256 chars, CSF005 = 256 chars) available for future field expansion. Extended fields for SHIPTHS similarly include CHF003 (178 chars), CHF004 (256 chars), CHF005 (256 chars).
- The "Show Deleted" toggle on the Accessorial Charges grid defaults to hidden ('N'). When set to 'Y', deleted accessorial rows display with a visual distinction.
- Duplicate accessorial Record IDs for the same Company + Customer + Ship-To are rejected. If the system finds an existing record with a matching key where GBBSHSA.BADEL = 'D', the user is prompted to reactivate rather than add a duplicate.
- The program supports dual file environments ('G' = production, 'Z' = test) for accessorial file processing. This is a deployment configuration detail and does not affect the user-facing workflow.

**Gherkin Style**

**User Story**
As a User, I want to record cash receipt transactions using Individual Entry so that customer payments and miscellaneous cash are accurately captured and stored for posting.

---

### Pre-conditions

- User is logged in with Cash Receipts permissions
- Company Number 10 exists and is valid
- DR G/L Account, CR G/L Account, and Discount G/L Account are configured in GCRGLGG (fetched from ARCONT on first access)
- Customer data exists in ARCUST
- Invoice data exists in ARDETL for customer-based payments

### Post-conditions

- Transaction is saved to QS36F.GCRIEGG with ATTYPE = 'P'
- For customer-based payments: ATCUST, ATINV#, ATAMT, ATDISC, ATDATE, ATDESC, and ATSEQ# are populated
- For miscellaneous cash: ATAMT, ATDATE, ATDESC, and ATSEQ# are populated; ATCUST and ATINV# remain blank
- Grid displays updated totals (Total AR Applied, Total Discount, Total Cash, A/R Cash, Misc Cash)
- GL account edits are validated against GGLMAST and saved to GCRIEGG
- Salesman field updated from ARCUST for customer-based entries

---

### UI Screens & Acceptance Criteria

#### Screen 1: Selection Type Screen (Entry Point)

**Happy Path**
Scenario: User selects Individual Entry and proceeds

- **Given** the user navigates to Cash Receipts Entry
- **When** the Selection Type screen loads
- **Then** the dropdown displays "Individual Entry" as an option
- **And** DR G/L Account, CR G/L Account, and Discount G/L Account auto-populate from GCRGLGG (sequence 10)
- **And** all three GL account fields are editable
- **When** the user selects "Individual Entry" and clicks Continue
- **Then** the system navigates to the Individual Entry grid screen

**Alternative Path 1A: GL Account Modification**
Scenario: User edits GL account values before continuing

- **Given** the user is on the Selection Type screen
- **When** the user modifies a GL account value and clicks Continue
- **Then** the system validates the account exists in QS36F.GGLMAST (V007)
- **And** if valid, the change is saved to CRGLGG table
- **And** user proceeds to Individual Entry grid

**Alternative Path 1B: Invalid GL Account**
Scenario: User enters invalid GL account

- **Given** the user modifies a GL account field
- **When** the account does not exist in QS36F.GGLMAST
- **Then** error message displays: "Invalid GL Account Number"
- **And** user cannot proceed until corrected

---

#### Screen 2: Individual Entries Aggregation Grid (Main Grid)

**Components**
- Individual Entries Aggregation Grid (reference Data Mappings section)
- Header Totals (reference Data Mappings section)

**Happy Path**
Scenario: Display aggregated individual entries

- **Given** the user selects Individual Entry and clicks Continue
- **And** transactions exist in GCRIEGG with ATTYPE = 'P'
- **When** the Individual Entry screen loads
- **Then** all records display grouped by Customer No and Description
- **And** each row shows: Customer No, Customer Name, Description, Open Balance, Invoice Gross Total, Discount Amount Total, Total Cash Amount, Total Balance Due
- **And** header totals display: Total AR Applied, Total Discount, Total Cash, A/R Cash, Misc Cash

**Alternative Path 2A: Empty Grid**
Scenario: No existing transactions

- **Given** the user navigates to Individual Entry screen
- **When** no records exist in CRIEGG for the current session
- **Then** an empty grid displays with all column headers visible
- **And** header totals show all zeros

---

#### Screen 3: Individual Entry Detail Grid (View Action)

**Components**

- Individual Entry Detail Grid (reference Data Mappings section)
- Summary Card (Customer No, Customer Name, Description)

**Happy Path**
Scenario: View detail entries for a customer/description group

- **Given** aggregated entries exist in the main grid
- **When** the user clicks View action on an aggregated row
- **Then** detail grid displays all records for that Customer No and Description
- **And** each row shows: Seq No, Invoice Number, Open Balance, Invoice Date, Invoice Amount, Discount Amount, Total Cash Amount, Date, Type, Description, Balance Due
- **And** Type field displays based on payment status (C010)

---

#### Screen 4: Transaction Entry Screen (New Entry)

**Components**

- Header Fields (reference Data Mappings section)
- GL Account Fields (reference Data Mappings section)

**Happy Path - Miscellaneous Cash Entry (Default)**
Scenario: Create miscellaneous cash entry

- **Given** the user clicks "New Entry" button
- **When** the Transaction Entry screen opens
- **Then** Sequence Number auto-populates with (highest existing GCRIEGG.ATSEQ# + 10) (C002)
- **And** Company Number displays "10" and is read-only
- **And** Misc Cash toggle is ON by default
- **And** Customer Number, Invoice Number, and Discount fields are disabled
- **And** Transaction Date defaults to current date (mmddyy format)
- **When** the user enters Payment Amount and Description
- **And** clicks Save
- **Then** the record is written to QS36F.GCRIEGG with ATTYPE = 'P' (V009)
- **And** ATCUST and ATINV# remain blank/null
- **And** success message displays: "Transaction saved successfully"
- **And** the grid refreshes to show the new entry

**Happy Path - Customer-Based Payment**
Scenario: Create customer-based payment entry

- **Given** the Transaction Entry screen is open
- **When** the user turns OFF the Misc Cash toggle
- **Then** Customer Number dropdown becomes enabled with valid customers from ARCUST
- **And** Invoice Number field becomes enabled
- **And** Discount Amount field becomes enabled
- **When** the user selects a Customer and enters a valid Invoice Number (not starting with 9)
- **Then** the system validates invoice belongs to customer and has open balance (V005)
- **And** Payment Amount auto-fills with (ARDETL.ADAMT - ARDETL.ADPART - ARDETL.ADPAY)
- **And** Due Date auto-fills with ARDETL.ADDUDT and becomes read-only
- **And** Terms auto-fills from ARCUST and becomes read-only
- **And** Salesman is populated from ARCUST into GCRIEGG
- **And** DR, CR, Discount GL Accounts auto-fill from CRGLGG with descriptions
- **When** the user enters Description and clicks Save
- **Then** the record is saved to QS36F.GCRIEGG with all customer payment fields populated

**Alternative Path 4A: Prepayment Invoice (Starts with 9)**
Scenario: Enter prepayment invoice

- **Given** a customer is selected
- **When** the user enters an invoice number starting with '9'
- **Then** no validation is performed against ARDETL
- **And** the invoice is accepted immediately
- **And** Payment Amount, Due Date, and Terms are not auto-populated

**Alternative Path 4B: Invalid Invoice for Customer**
Scenario: Invoice validation fails

- **Given** a customer is selected with Customer Number = X
- **When** the user enters an invoice number that does not belong to the customer
- **Or** the invoice is fully paid ((ARDETL.ADAMT - ARDETL.ADPART) - ARDETL.ADPAY - CRIEGG.ATMT - CRPSGG.ATMT = 0)
- **Then** error displays: "Invoice is fully paid or invalid for this customer"
- **And** save is prevented

**Alternative Path 4C: Missing Description**
Scenario: Description not entered

- **Given** the Transaction Entry screen is populated
- **When** the user attempts to save without entering Description
- **Then** error displays: "Description is required"
- **And** the save operation is prevented
- **And** the Description field is highlighted

**Alternative Path 4D: Missing Payment Amount for Misc Cash**
Scenario: Misc cash without payment amount

- **Given** Misc Cash toggle is ON
- **When** the user attempts to save without entering Payment Amount
- **Then** error displays: "Payment Amount is required for miscellaneous cash" (V006)
- **And** the save operation is prevented

**Alternative Path 4E: GL Account Modified**
Scenario: User modifies GL account in transaction entry

- **Given** GL accounts are auto-populated in Transaction Entry
- **When** the user modifies any DR, CR, or Discount GL Account
- **Then** the system validates the account exists in QS36F.GGLMAST (V007)
- **And** if valid, the modified value is saved to QS36F.GCRIEGG on Save
- **And** if invalid, error displays: "Invalid GL Account - must exist in GGLMAST"

---

#### Screen 5: Edit Entry Screen

**Happy Path - Edit Customer-Based Entry**
Scenario: Edit existing customer payment

- **Given** an existing customer-based transaction in the grid
- **When** the user selects the transaction for editing
- **Then** Customer Number field is read-only/disabled
- **And** Invoice Number field is read-only/disabled
- **And** Payment Amount, Discount Amount, Transaction Date, Description, and GL Account fields are editable
- **When** the user modifies fields and clicks Save
- **Then** the system updates the record in GCRIEGG based on ATSEQ# (C010)
- **And** success message displays: "Transaction updated successfully"
- **And** the grid refreshes with updated values

**Happy Path - Edit Miscellaneous Cash Entry**
Scenario: Edit existing misc cash entry

- **Given** an existing misc cash transaction in the grid
- **When** the user selects the transaction for editing
- **Then** Customer Number and Invoice Number fields remain disabled (not applicable)
- **And** Discount Amount field remains disabled (not applicable)
- **And** Payment Amount, Transaction Date, Description, and DR/CR GL Account fields are editable
- **When** the user modifies fields and clicks Save
- **Then** the record is updated in GCRIEGG based on ATSEQ#

---

### Business Rules

| Rule ID | Name | Description |
|--------|------|-------------|
| BV001 | Selection Type required | Selection Type is mandatory before proceeding to entry screens |
| BC002 | Sequence auto-increments | Sequence Number auto-increments by 10 from highest existing GCRIEGG.ATSEQ# |
| BV003 | Optional customer for misc cash | Customer Number is optional; when blank, entry is treated as Miscellaneous Cash |
| BV004 | Invoice required when customer present | Invoice Number is mandatory when Customer is selected (non-misc cash) |
| BV005 | Invoice must belong to customer and have balance | Invoice must belong to selected customer and have open balance: ((ARDETL.ADAMT - ARDETL.ADPART) - ARDETL.ADPAY - CRIEGG.ATMT - CRPSGG.ATMT) <> 0. Exception: invoices starting with '9' (prepayments) bypass validation |
| BV006 | Payment required for misc cash | Payment Amount is mandatory for miscellaneous cash entries |
| BV007 | Validate GL accounts against GGLMAST | G/L account edits must be validated against QS36F.GGLMAST; auto-fill from CRGLGG for customer-based payments |
| BC008 | Auto-fetch terms and due date | Customer-based entries auto-fetch Terms from ARCUST and Due Date from ARDETL.ADDUDT |
| BV009 | Save transactions as payment | All transactions save with ATTYPE = 'P' to QS36F.GCRIEGG |
| BC010 | Derive Type value from payment status | Type field derived: "Prepay" when invoice starts with 9; "Partial Pay" when ATAMT < (ADAMT-ADPART-ADPAY); "Over Pay" when ATAMT > (ADAMT-ADPART-ADPAY); otherwise blank |
| BC011 | Open balance formula | Open Balance = (ARDETL.ADAMT - ARDETL.ADPART) - ARDETL.ADPAY |
| BC012 | Balance due formula | Balance Due = (ARDETL.ADAMT - ARDETL.ADPART) - ARDETL.ADPAY - CRIEGG.ATAMT |
| BC013 | Total cash amount formula | Total Cash Amount: For misc cash = CRIEGG.ATAMT; For customer payment = CRIEGG.ATAMT - CRIEGG.ATDISC |
| BC014 | Total AR applied formula | Total AR Applied = SUM(GCRIEGG.ATAMT) for customer-based payments only |
| BC015 | A/R cash formula | A/R Cash = SUM(ATAMT - ATDISC) for all non-misc cash entries |
| BC016 | Misc cash total formula | Misc Cash Total = SUM(ATAMT) where ATCUST is blank/null |
| BV017 | No discount on misc cash | Discount amount cannot be added for miscellaneous cash entries |

---

#### Integration Points (Internal)

| Integration | Description | Direction |
|------------|-------------|-----------|
| AR Customer Master (ARCUST) | Retrieve customer information (name), terms, and salesman in real time when a customer is selected in Transaction Entry. | Inbound (read) |
| AR Invoice Detail (ARDETL) | Validate invoices and retrieve invoice amounts, due date, and invoice date when an invoice number is entered for customer-based payments. | Inbound (read) |
| GL Master (GGLMAST) | Validate that entered GL account numbers exist when users modify GL account fields. | Inbound (read) |
| Cash Receipts GL Config (CRGLGG/GCRGLGG) | Retrieve default DR, CR, and Discount GL accounts on screen load and persist user changes to GL defaults. | Bidirectional |
| Pay Statement Module (CRPSGG) | Check existing applied amounts during invoice validation to calculate remaining invoice balance. | Inbound (read) |

#### Integration Points (External)

| Integration | Description | Direction |
|------------|-------------|-----------|
| None | No external integrations are defined for this use case at this time. | N/A |

---

### Data Mappings for Components

#### Individual Entries Aggregation Grid (1st Grid)

**Screen**: Individual Entries Aggregation Grid 
**Component**: Grid Row

| UI Field Name | DB Mapping |
|---------------|-----------|
| Customer No | CRIEGG.ATCUST (aggregation key) |
| Customer Name | ARCUST.ARNAME (first 20 chars) |
| Description | CRIEGG.ATDESC (aggregation key) |
| Open Balance | Calculated: SUM((ARDETL.ADAMT - ARDETL.ADPART) - ARDETL.ADPAY) per group |
| Invoice Gross Total | Calculated: SUM(CRIEGG.ATAMT) per group |
| Discount Amount Total | Calculated: SUM(CRIEGG.ATDISC) per group |
| Total Cash Amount | Calculated: For misc cash = SUM(ATAMT); otherwise = SUM(ATAMT - ATDISC) per group |
| Total Balance Due | Calculated: SUM((ARDETL.ADAMT - ARDETL.ADPART) - ARDETL.ADPAY - CRIEGG.ATAMT) per group |

#### Individual Entry Detail Grid (2nd Grid - View Action)

##### Summary Card

**Screen**: Detail Grid  
**Component**: Summary Card

| UI Field Name | DB Mapping |
|---------------|-----------|
| Customer No | CRIEGG.ATCUST |
| Customer Name | ARCUST.ARNAME (first 20 chars) |
| Description | CRIEGG.ATDESC |

##### Detail Grid Rows

**Screen**: Detail Grid  
**Component**: Grid Row

| UI Field Name | DB Mapping |
|---------------|-----------|
| Invoice Number | CRIEGG.ATINV# |
| Open Balance | Calculated: (ARDETL.ADAMT - ARDETL.ADPART) - ARDETL.ADPAY |
| Invoice Date | ARDETL.ADDATE |
| Invoice Amount | CRIEGG.ATAMT |
| Discount Amount | CRIEGG.ATDISC |
| Total Cash Amount | Calculated: For misc cash = ATAMT; otherwise = ATAMT - ATDISC |
| Date | CRIEGG.ATDATE |
| Type | Calculated: "Prepay" if invoice starts with 9; "Partial Pay" if ATAMT < balance; "Over Pay" if ATAMT > balance; else blank |
| Description | GCRIEGG.ATDESC |
| Balance Due | Calculated: (ARDETL.ADAMT - ARDETL.ADPART) - ARDETL.ADPAY - CRIEGG.ATAMT |

#### Transaction Entry Screen

##### Header

**Screen**: Transaction Entry  
**Component**: Header

| UI Field Name | DB Mapping |
|---------------|-----------|
| Sequence Number | GCRIEGG.ATSEQ# (auto-increment by 10) |
| Company Number | Fixed value: 10 (read-only) |
| Customer Number | GCRIEGG.ATCUST (lookup to ARCUST) |
| Invoice Number | GCRIEGG.ATINV# |
| Payment Amount | GCRIEGG.ATAMT (currency, 2 decimals) |
| Discount Amount | GCRIEGG.ATDISC (currency, 2 decimals) |
| Transaction Date | GCRIEGG.ATDATE (mmddyy format) |
| Due Date | ARDETL.ADDUDT (read-only, auto-populated) |
| Terms | ARCUST.Terms (read-only, auto-populated) |
| Description | GCRIEGG.ATDESC (mandatory) |
| Notif of Diff | GCRIEGG field (blank or 'Y', optional) |
| Misc Cash Toggle | UI control (determines entry type) |

##### GL Accounts

**Screen**: Transaction Entry  
**Component**: GL Accounts

| UI Field Name | DB Mapping |
|---------------|-----------|
| DR G/L Account | GCRIEGG (validated against GGLMAST) |
| CR G/L Account | GCRIEGG (validated against GGLMAST) |
| Discount G/L Account | GCRIEGG (validated against GGLMAST) |

##### Hidden Fields

**Screen**: Transaction Entry  
**Component**: Hidden

| UI Field Name | DB Mapping |
|---------------|-----------|
| Salesman | GCRIEGG (populated from ARCUST) |
| ATTYPE | Fixed value: 'P' |
| FILLER (f31#1) | Due date stored at position 26, 6 chars |

#### Header Totals

**Screen**: Grid Screen  
**Component**: Header Totals

| UI Field Name | DB Mapping |
|---------------|-----------|
| Total AR Applied | Calculated: SUM(GCRIEGG.ATAMT) for customer payments only |
| Total Discount | Calculated: SUM(GCRIEGG.ATDISC) |
| Total Cash | Calculated: For customer = SUM(ATAMT - ATDISC); For misc = SUM(ATAMT) |
| A/R Cash | Calculated: SUM(ATAMT - ATDISC) for non-misc entries |
| Misc Cash | Calculated: SUM(ATAMT) where ATCUST is blank/null |

---

### Notes

- Grand totals should combine both Individual Entry (IE) and Pay Statement (PS) grids
- When no records exist in CRIEGG, display empty grid with column headers only
- GL account values from Selection Type screen are stored in QS36F.GCRGLGG with sequence no. 10
- GL edits in Transaction Entry save to GCRIEGG only (not CRGLGG)


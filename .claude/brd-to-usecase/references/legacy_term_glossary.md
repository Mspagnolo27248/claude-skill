# Legacy Term Glossary — AS/400 / iSeries to Modern Equivalent

Use this when stripping legacy terminology from BRDs. Replace legacy terms with the
modern equivalent on the right. Never include legacy terms in the output use case.

## Platform / Architecture Terms

| Legacy Term | Modern Equivalent |
|-------------|-------------------|
| AS/400, iSeries, IBM i | *(omit — do not reference the platform)* |
| RPG, RPGLE, CL | *(omit — implementation detail)* |
| Physical file (PF) | Database table |
| Logical file (LF) | Database view or index |
| Data queue | Message queue / event |
| Program (e.g., GCRPGM1) | *(omit or reference by function name)* |
| Service program | *(omit)* |
| Library / QSYS | *(omit)* |
| QS36F. prefix | Retain as schema qualifier on table names (e.g., QS36F.GCRIEGG) |

## UI / Screen Terms

| Legacy Term | Modern Equivalent |
|-------------|-------------------|
| Subfile | Grid / data table |
| Subfile record | Grid row |
| Display file | Screen / form |
| Panel | Screen |
| Green screen | Screen |
| Window (pop-up panel) | Modal dialog |
| F3=Exit | Cancel button / Exit button |
| F4=Prompt / F4 lookup | Dropdown / lookup / search field |
| F5=Refresh | Refresh button |
| F6=New | New / Add button |
| F12=Cancel | Cancel button |
| F10=Flip | Toggle / tab |
| Option 1, Option 2, Option 5 | Action buttons (View, Edit, Delete, etc.) |
| Roll up / Roll down | Scroll / pagination |
| Position to | Search / filter |
| Inquiry screen | Read-only view / detail screen |
| Maintenance screen | Edit form |
| Maintenance mode (MNT) | Edit access / write access (e.g., "User has edit access to the [Module] module") |
| Inquiry mode (INQ) | Read-only access / view-only access (e.g., "Read-only access restricts edit operations") |
| MNT mode | Edit access |
| INQ mode | Read-only access |
| Work-with screen | List/grid management screen |
| Page header | Screen header / toolbar |
| Indicator *IN50, *IN51 | Conditional field visibility / field enable state |

## Data / Field Terms

| Legacy Term | Modern Equivalent |
|-------------|-------------------|
| Packed decimal | Numeric / currency field |
| Zoned decimal | Numeric field |
| Character field | Text field |
| COMP field | *(omit — internal storage detail)* |
| Blank/zeros default | Default value: null / 0 |
| High values | Maximum / sentinel value |
| Low values | Minimum / sentinel value |
| \*ALL | All records / no filter |
| CHAIN (read by key) | Record lookup by key |
| READE / READPE | Read records (filtered query) |
| SETLL / SETGT | Position cursor (query range) |
| WRITE (output) | Insert record |
| UPDATE | Update record |
| DELETE | Delete record |

## Process / Workflow Terms

| Legacy Term | Modern Equivalent |
|-------------|-------------------|
| Batch job | Background job / scheduled process |
| Interactive job | User session |
| Submit job (SBMJOB) | Queue for processing / background task |
| Spool file | Report / print output |
| Data area | System configuration value |
| User profile | User account / permissions |
| Authority checking | Permission check / access control |

## Business Module Abbreviations (Project-Specific)

| Abbreviation | Full Name |
|--------------|-----------|
| AR | Accounts Receivable |
| AP | Accounts Payable |
| GL / G/L | General Ledger |
| CR | Cash Receipts |
| IE | Individual Entry |
| PS | Pay Statement |
| PO | Purchase Order |
| SO | Sales Order |

## Notes

- **Retain all table and field names exactly** (e.g., `GCRIEGG`, `ARCUST.ARNAME`, `ARDETL.ADAMT`)
  even though these originate in the legacy system. They are the integration contract.
- **QS36F. schema prefix**: Retain when present in BRD (e.g., `QS36F.GGLMAST`) for precision.
- When the BRD references a program name for a business rule (e.g., "GCRPGM5 validates the invoice"),
  convert to a functional description: "System validates the invoice" — drop the program name.
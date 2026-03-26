# [Use Case Title]

**Gherkin Style**

**User Story**
As a [Role], I want to [action] so that [business outcome].

---

### Pre-conditions

- [Permission / access requirement]
- [Required master data record existence, e.g., "Customer record exists in ARCUST"]
- [System configuration requirement, e.g., "GL accounts configured in TABLE.FIELD"]

### Post-conditions

- [Record written: TABLE.FIELD = value]
- [Calculated fields populated: list field names]
- [UI state: grid refreshes, totals update, etc.]

---

### UI Screens & Acceptance Criteria

> *Note: Screen names are functional; Figma wireframe names may differ. Update screen names once wireframes are confirmed.*
> *(Or: Screen names sourced from Figma — Frame: [Frame Name])*

---

#### Screen 1: [Screen Name]

**Components**
- [Component 1] (reference Data Mappings section)
- [Component 2] (reference Data Mappings section)

**Happy Path**
Scenario: [Descriptive scenario name]

- **Given** [initial state / precondition]
- **When** [user action or system event]
- **Then** [expected outcome]
- **And** [additional outcome]

**Alternative Path 1A: [Short Name]**
Scenario: [Descriptive scenario name]

- **Given** [context]
- **When** [action or condition]
- **Then** [outcome]
- **And** [additional outcome]

**Alternative Path 1B: [Short Name]**
Scenario: [Descriptive scenario name]

- **Given** [context]
- **When** [action or condition]
- **Then** [outcome]

---

#### Screen 2: [Screen Name]

**Components**
- [Component 1] (reference Data Mappings section)

**Happy Path**
Scenario: [Descriptive scenario name]

- **Given** [initial state]
- **When** [action]
- **Then** [outcome]
- **And** [additional outcome]

**Alternative Path 2A: [Short Name]**
Scenario: [Descriptive scenario name]

- **Given** [context]
- **When** [condition]
- **Then** [outcome]

---

### Business Rules

| Rule ID | Name | Description |
|---------|------|-------------|
| BV001 | [Validation rule name] | [Description with exact field references] |
| BC002 | [Calculation rule name] | [Formula with exact field references, e.g., Field = TABLE.FIELD1 - TABLE.FIELD2] |

---

#### Integration Points (Internal)

| Integration | Description | Direction |
|-------------|-------------|-----------|
| [Table/Module Name (TABLE)] | [What data is read or written and when] | Inbound (read) / Outbound (write) / Bidirectional |

#### Integration Points (External)

| Integration | Description | Direction |
|-------------|-------------|-----------|
| None | No external integrations defined for this use case. | N/A |

---

### Data Mappings for Components

#### [Screen Name] — [Component Name]

**Screen**: [Screen Name]
**Component**: [Component Name]

| UI Field Name | DB Mapping | Rules/Notes |
|---------------|------------|-------------|
| [Label shown in UI] | TABLE.FIELDNAME | e.g., required; Y / N / blank; default 'N' |
| [Label shown in UI] | Calculated: [formula] | read-only |
| [Label shown in UI] | [DB MAPPING TBD] | |

---

### Notes

- [Edge case or clarification not captured in scenarios]
- [Figma gap: UI element with no DB mapping, or vice versa]
- [Deferred item or open question]
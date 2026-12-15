# LocalGrow × Statistics Botswana

## Agricultural data integration discovery questionnaire

This working discussion guide is for identifying a safe and useful first integration slice. It does not imply that a connection, data-sharing agreement, or institutional endorsement already exists.

Use roles or team names rather than personal contact details. Do not include personal or farmer-level data, credentials, private keys, confidential source records, or other secrets. Share sample files and policies only through a channel approved by both organizations.

### 1. Data ownership and meaning

Start with the datasets and the people accountable for them.

1. Which agricultural datasets, indicators, or publications could be relevant to a first pilot? Which are out of scope?
   - Name the dataset and its owning unit; mark anything that is out of scope.
2. Where are the current schema, data dictionary, and indicator definitions maintained? Who approves changes?
   - Describe the source of truth and who can approve a definition change.
3. Which roles or teams should review the data contract and approve a pilot exchange?
   - Roles or teams are enough. Do not enter personal contact details here.

### 2. Structure, place, and time

These details determine whether two records can be compared safely.

4. What geographic and time granularity is available and permitted?
   - For example: district, sub-district, year, quarter, month, or reporting period.
5. Which geography, crop, establishment, or other identifiers are used, and are crosswalks available?
   - Describe code systems and versioning. Do not paste personal or farmer-level identifiers.
6. Which formats and representative non-sensitive sample files can be shared for schema review?
   - CSV, XLSX, JSON, database views, or other formats; include encoding and delimiter notes if known.

### 3. Refresh and data quality

Agree how data changes, and what should happen when a row fails a check.

7. How often are these datasets refreshed, and what are typical file sizes or row counts?
   - Note whether delivery is scheduled, event-based, or requested case by case.
8. Which validation rules, known limitations, or quality thresholds must be preserved?
   - How are corrections, missing values, revisions, and late records represented?
9. Who investigates rejected rows, and what response or correction loop is preferred?
   - Include expected acknowledgement, retry, and escalation practices if they exist.

### 4. Governance and permitted use

The integration must follow each organization's rules, not assume them.

10. What classification, privacy, consent, retention, or residency rules apply?
    - Describe requirements or link to a policy; do not enter confidential content.
11. Which outputs may LocalGrow receive, and at what level of aggregation or access?
    - Clarify publication, internal-use, partner-viewer, and suppression requirements.
12. What provenance, audit, access logging, and retention evidence is required?
    - Include who needs to review or export the records and how long they are kept.

### 5. Connection and pilot success

Choose an integration method and a measurable first outcome together.

13. Which exchange methods are supported or preferred for a pilot?
    - For example: secure file exchange, managed storage, API, or a controlled manual transfer.
14. What authentication, network, encryption, and environment requirements must be met?
    - Share requirements only; never include passwords, tokens, private keys, or endpoint secrets.
15. What would make a limited pilot useful, safe, and worth expanding?
    - Describe the sample dataset, review steps, expected output, and acceptance criteria.

## Sharing and response handling

This is a discussion guide, not an online form. It does not submit or transmit responses. Record notes separately and share them only through a channel agreed by both organizations. Do not attach confidential records or credentials to a response.

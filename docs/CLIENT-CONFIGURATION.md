# Missing client information

Do not publish the storefront as a live pharmacy until the following are supplied and verified. The website stores these as configurable fields and will not treat placeholders as certified facts.

## Identity and premises

- Legal pharmacy name as on the retail drug licence
- Trading name / fascia
- Licensed premises address, city, state, PIN
- GSTIN, if applicable
- Working hours
- Public phone and email
- Grievance officer name and contact
- Privacy / data-protection contact

## Licensing

- Retail drug licence number(s) and issuing State Licensing Authority
- Licence validity dates
- Certified copy of the licence
- Confirmation of conditions that affect home delivery or online sale
- Registered pharmacist name, registration number and council
- Proof of pharmacist registration

Do not invent licence or registration numbers. Leave verification flags off until original documents are reviewed.

## Commerce

- Whether the licence permits any form of online medicine sale
- Serviceable geography for delivery, if any
- Temperature-sensitive item policy
- Payment provider credentials (not connected)
- Live inventory, batch, expiry, MRP and GST
- Brand authorisations where required

Until then the site stays in enquiry-first mode. Restricted schedules cannot be checked out even if dispensing is later enabled.

## Production security

- Replace demonstration staff passwords
- Set a unique `SESSION_PASSWORD` of 32+ characters
- Move prescription files to encrypted object storage
- Serve the site over HTTPS
- Complete a DPDP readiness review before processing live personal data
- Confirm retention and deletion schedules with counsel

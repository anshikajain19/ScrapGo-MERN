# Database Design

|Collection|Important data|Reason|
|---|---|---|
|users|Unique email, hidden hash, session version, role, service areas, category IDs|One login and optional collector profile|
|categories|Unique name, unit, rate, enabled flag, rate history|Current public quote|
|pickups|Indexed customer, collector, date and status, embedded location, items, history, settlement and review|Single document for consistent updates|
|notices|Indexed user, message and read flag|Personal inbox|
|tickets|Owner, message, response and status|Support follow-up|

Mongoose timestamps record creation and modification. Versioned saves detect concurrent edits. Rates are copied intentionally to preserve history. Profile address and prior pickup addresses are reusable. Categories are disabled instead of removed.

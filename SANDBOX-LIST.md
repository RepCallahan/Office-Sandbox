# Sandbox running list

Last updated: Fri Dec 11, 2026

Rules: the sandbox is a practice copy on fake data. Changes get made and tested here first. Nothing goes to the live apps until Calvin says "go live".

## Ready in the sandbox
- Budget, Office Hub, Passwords, District Day planner and the phone app, copied from the live apps on Dec 11, 2026.
- Fake office: 8 staff with illustrated pictures (Calvin as admin), 4 announcements with read confirmations, and time off (approved and pending) that shows on the Hub calendar.
- Everything is treated as stored in Cloudflare. The old "add a Trello storage card" warning does not show.
- Nothing in the sandbox can reach the real office server, staff, email or notifications.

## Found in the sandbox: needs a real update (not live yet)
1. Office Passwords: the About text (logins.html, "about-text") still says logins are stored on Trello cards. Reword for Cloudflare.
2. Office Hub: the messages "Storage is full... add a card named Document Storage" and "A Document Storage card cannot be found" (docs.js) describe the old Trello storage. Reword or remove.
3. Office Budget: the same old Trello card wording is still in the code (budget.js needCard / setup messages). It is hidden when the budget is in Cloudflare, but should be cleaned up.
4. Do a full sweep of visible wording in all apps for "Trello card", "pluginData" and storage-card language.

## Still to build in the sandbox
- Phone app: fake staff list on Today, fake calendar and time off, so it matches the Hub.
- A refresh step: copy the newest live code into the sandbox before each round of changes.
- Fake pictures on District Day and any other place that shows staff.

## Open items outside the sandbox
- App icon: Calvin has not picked a concept (badger set 1 to 4).
- Grok: clear the 2 stuck "waiting for Google" items in the Worker outbox.
- Back up readable Worker source into GitHub (the Worker source is not in GitHub today).
- Remove Google-only code inside the Worker (riskiest, do last, may skip).
- Announcement pictures: scrapped for now.
- Project doc claude/working-agreements.md is out of date.

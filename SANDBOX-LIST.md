# Sandbox change list

Every change made in the sandbox is logged here. When it is time for a live update, this is the checklist of what to push to the real repositories.

Rule: changes are made and tested in the sandbox first. Nothing goes live until Calvin says "go live".

Columns: Date | App | What changed in the sandbox | Needs a live update? | Status

## Change log (newest first)

| Date | App | What changed | Live update needed? | Status |
|---|---|---|---|---|
| Dec 12 | Office Hub (sandbox) | Auto-sort by priority: when the board loads, and when a priority is changed from Office Priority, the To Do List and the Doing/Working on List are put in order High, Medium, Low, none (cards keep their order within a group). Only moves cards when a list is out of order, only for someone who has tapped Allow for the Hub, never touches other lists. Checked at most every 45 seconds. Tested with pretend cards | **LIVE Dec 12** in the real Office-Budget (client.js v=20261212t). A card made by the Hub's Assign form lands at the top and is placed on the next board load | Done |
| Dec 12 | Office Hub (sandbox) | Card Priority button and menu are named "Office Priority". New list menu choice "Priority (High to Low)" sorts a list High, Medium, Low, then no priority (a one-time sort each time it is chosen, not automatic; needs the list-sorters capability on). Tested with pretend cards | **LIVE Dec 12** in the real Office-Budget (client.js v=20261212s) | Done |
| Dec 12 | Office Hub (sandbox) | Every card on every board with the Hub switched on shows a clickable "Priority: None" on its back (default), or e.g. "High Priority" once set. Replaces the hide-when-unset change, because without it a card with no priority had no way to set one | **LIVE Dec 12** in the real Office-Budget (client.js v=20261212r) | Done |
| Dec 12 | Office Hub (sandbox) | Nothing shows on the back of the card when no priority is set (the Priority button still sets one) | **LIVE Dec 12** in the real Office-Budget (client.js v=20261212q) | Done |
| Dec 12 | Office Hub (sandbox) | Priority on the back of the card also says "High Priority" etc. (no separate title), and "Priority not set" when empty | **LIVE Dec 12** in the real Office-Budget (client.js v=20261212p) | Done |
| Dec 12 | Office Hub (sandbox) | Priority wording: chips and the card badge now say "High priority", "Medium priority", "Low priority" (was High, Medium, Low) | **LIVE Dec 12** in the real Office-Budget (v=20261212q) | Done |
| Dec 12 | Office Hub (sandbox) | Priority save retries: if Trello does not confirm the priority right after the card is made (the board may not know the new card for a few seconds), the Hub tries again up to 5 times, 1.8 seconds apart, then shows Trello's reason if it still fails | **LIVE Dec 12** in the real Office-Budget (v=20261212p). Real Trello behavior not yet confirmed | Done |
| Dec 12 | Office Hub (sandbox) | Finished cards leave the to-do lists: when a to-do's Trello card is marked complete (only that; Done list and archived were removed Dec 12 at Calvin's request), the Hub removes that to-do from "To-dos you assigned" (checked each time the Hub loads and every 2 minutes). Ticking the card in My to-do list already marks it complete on the board; it now also removes the to-do. A card Trello can't find is left alone, and an empty answer from Trello never removes anything | **LIVE Dec 12** in the real Office-Budget (v=20261212n) | Done |
| Dec 12 | Office Hub (sandbox) | Priority follow-up: the Hub reads the priority back after saving it and says so if it could not be saved. The "To-dos you assigned" list shows the saved priority (or "Priority not saved"), drops the done / pending status for to-dos that have a Trello card, and gets an Open card link | **LIVE Dec 12** in the real Office-Budget (v=20261212m) | Done |
| Dec 12 | Office Hub (sandbox) | **Our own card priority** (replaces the ROKDAI Power-Up and the Custom Fields Priority dropdown). Priority (High, Medium, Low) is saved with each card by the Hub's Power-Up. Colored badge on the card front (red, orange, green) and on the card back; a **Priority** button inside the card opens a High / Medium / Low / None menu; the Hub's Assign to-do form sets it when it makes the card; My to-do list shows a priority chip and lists High first. Also brought the sandbox Hub up to date with the live assign-to-do-makes-a-Trello-card code (v30, Office-Budget PR 42) | **Yes, not live yet.** Needs client.js, app.js, documents.html and app.css in the real Office-Budget. Before going live the Power-Up's card badges, card buttons and card detail badges must be switched on in the Trello Power-Up admin page. Existing priorities are not copied over (Calvin will set them by hand). Mobile badge display is not confirmed | Done. **LIVE Dec 12** in the real Office-Budget (PR 43, v=20261212j). Power-Up capabilities still need switching on in Trello |
| Dec 12 | Office Hub (sandbox) | Due dates on to-do cards: real due dates show; a due date the Hub adds only so Trello can mark a card complete is tagged and never shown | **Yes.** Same app.js change in the real Office-Budget (v=20261212i). Live in the real Office-Budget Dec 12 | Done. **LIVE Dec 12** |
| Dec 12 | Office Hub (sandbox) | Checking an assigned Trello card in My to-do list marks it complete on the board (done mark if it has a due date, otherwise moves it to the list named Done; message if neither). Uses the Hub's public Trello API key; each person taps Allow once. Sandbox uses a pretend Trello | **Yes.** Same change in the real Office-Budget (documents/js/app.js, documents/js/client.js). Needs the allowed web address added in the Trello Auth settings. Live in the real Office-Budget Dec 12 | Done. **LIVE Dec 12** |
| Dec 12 | Office Hub (sandbox) | My to-do list now also shows Trello cards assigned to the signed-in person (read-only, with list name and due date, Overdue in red, Open card button). Cards done, archived, in a Done list, or the storage cards are left out. Only the assigned person sees a card. Refreshes every 2 minutes. Made-up cards in the sandbox | **Yes.** Same app.js change in the real Office-Budget (documents/js/app.js, v=20261212d). Live in the real Office-Budget (PR 35) but did not work: Trello does not allow the idMembers field, so the card list came back empty. Fixed in the sandbox (uses members, v=20261212e); the sandbox now rejects unknown fields like Trello does. Real fix waiting for Calvin go | Fixed in sandbox |
| Dec 11 | Administrator site (sandbox) | Pairing codes now look like the real ones (8 letters/digits, shown ABCD-1234) instead of 6 digits. Sign-in code is now 8 characters (sandbox code K7QM-4TXD) to match the real design | No, sandbox only. Matches the real Worker, see `claude/admin-site-design.md` | Done |
| Dec 11 | Passwords, Hub, Budget | Old Trello storage-card wording: Passwords About text now says logins are kept in office storage; the Hub and Budget storage-card hints are hidden from the start | **LIVE Dec 11** in the real Office-Budget (PR 26), together with the Budget 96% change | Done |
| Dec 11 | Budget | All usage bars (top summary, category list, overview groups) stay green and turn red at 96% used or more, or when over. Was 90%. The "nearly used" alert now says 96% | Yes, same number changes in the real Budget (app.js x4, budget.js x1) | Done in sandbox. **LIVE Dec 11** in the real Office-Budget (PR 26) |
| Dec 11 | Callahan Office Administrator (sandbox) | Added the Wisconsin coat of arms (image sent by Calvin) to the sign-in card and the loading screen, with the capitol line drawing kept behind it | Yes, use the same seal on the real site | Done |
| Dec 11 | Callahan Office Administrator (sandbox) | New sign-in page: navy, a see-through line drawing of a domed capitol building behind a slightly see-through card. New loading screen after sign-in: the building draws itself with a progress bar. Works on phone | Yes, use this design for the real site | Done |
| Dec 11 | Callahan Office Administrator (sandbox) | Activity log now has 4 views: Admin actions, Email addresses (verified or waiting, resend verification), Email sent (delivered, bounced, with reasons and a problems-only filter), Email received (forwarded or rejected). Changing someone's email makes it "waiting to verify" again. All made-up data in the sandbox | **Yes.** In the real site these read live from Cloudflare. See item 7 below | Mock-up done |
| Dec 11 | Admin site (sandbox) | Renamed to "Callahan Office Administrator" (page title, sign-in heading, sidebar and sandbox tab) | Yes, use this name for the real site | Done |
| Dec 11 | Admin site (sandbox) | Only Calvin can sign in. Removed the Admin team page and the second admin. Renamed the "Team" page to "People" | Yes, applies to the real Admin site build | Done |
| Dec 11 | Hub, planner, phone app (sandbox) | Put the original "staff" wording back. The "team member" change was dropped by Calvin, so it is NOT part of the real update. Hub, planner and phone app now match the real apps again except for the sandbox hookup. The Administrator site also says "staff" again, and its page heading is "People" | No. Dropped | Done |
| Dec 11 | Admin site and phone app (sandbox) | Removed job titles. Everyone is "Admin" or a team member. Calvin has the final say: only he adds or removes admins and he cannot be revoked | Yes, applies to the real Admin site build | Done |
| Dec 11 | Admin site (new, sandbox) | New "Callahan Office Administrator" tab (the Admin site): admin-only sign-in, People page (change email, new pairing code, sign out phone, revoke access, restore, remove data), Phones page, System health page (server, email, notifications, Google off, waiting items, storage, versions), Activity log, Admin team page (all admins equal) | **Yes, a big new build.** See the "Admin site: what a real version needs" section | Mock-up done |
| Dec 11 | Phone app (sandbox) | Time off tab (balances, 2 requests waiting for approval, upcoming and past time off, holidays) and Calendar tab (who is off, holidays) now show fake data that matches the Hub | No (sandbox only) | Done |
| Dec 11 | Phone app (sandbox) | Today screen now lists the 8 fake staff with pictures and who is in or out (Jordan out sick), matching the Hub | No (sandbox only) | Done |
| Dec 11 | Sandbox | Added a "Read me: update list" tab that shows this list inside the sandbox | No (sandbox only) | Done |
| Dec 11 | Sandbox | Fake office added: 8 staff with illustrated pictures, 4 announcements with read confirmations, time off on the Hub calendar | No (sandbox only) | Done |
| Dec 11 | Budget (sandbox) | Treats storage as Cloudflare, so the "add a Trello storage card" warning does not show | No (sandbox only; the live app already behaves this way) | Done |
| Dec 11 | Sandbox | Built: tabs for Budget, Office Hub, Passwords, District Day and the phone app, with a pretend office server | No (sandbox only) | Done |

## Small changes found for the next live update

These are small, wording-level fixes found while using the sandbox. Check them off in the sandbox first, then push them together.

| # | App | Change | Status |
|---|---|---|---|
| 1 | Passwords | About text (logins.html, "about-text") still says logins are stored on Trello cards. Reword for Cloudflare | Done in sandbox and built for the real update | |
| 2 | Office Hub | "Storage is full... add a card named Document Storage" and "A Document Storage card cannot be found" messages (docs.js) describe the old Trello storage. Reword or remove | Visible hint hidden in sandbox and built for the real update. The old Trello-card error messages stay in the code but cannot show now that storage is in Cloudflare | |
| 3 | Budget | Old Trello storage-card wording remains in budget.js (needCard and setup messages). Hidden when stored in Cloudflare, but clean it up | Visible hint hidden in sandbox and built for the real update. The old Trello-card messages stay in the code but cannot show now that storage is in Cloudflare | |
| 4 | All apps | Sweep visible wording for "Trello card", "pluginData" and storage-card language | Checked. Everything people can see is fixed. Remaining mentions are code comments and unused fallback messages, left alone on purpose | |

## Admin site: what a real version needs
The sandbox Admin site is a mock-up. A real one is a new build, not a small change. Needs:
1. A new page hosted at its own address (for example on the Cloudflare Worker or its own Pages site), separate from the staff apps.
2. Calvin-only sign-in: an emailed one-time code sent only to Calvin. The sandbox code (K7QM-4TXD) is fake. Real: 8 letters or digits, valid 10 minutes, 5 tries.
3. New admin actions in the Worker `callahan-office`: change a staff email, create a pairing code, sign a phone out, revoke or restore access, remove a person's data from the boards, clear waiting items, read system health. The Worker source is not in GitHub, so back it up there first (see open items).
4. Revoke must also stop pairing codes, notifications and email for that person. Remove data must keep budget totals unchanged and keep authored announcements.
5. A permanent activity log (who did what, when) kept in the Worker, not on the page.
6. Only Calvin has access to this site. There is no list of admins and no "Admin team" page. There are no job titles. Calvin can do everything and nobody can revoke him.
7. Live email information: the real Activity log reads Cloudflare directly, not a copy. Sources (all confirmed to work with our Cloudflare access on Dec 11): Email Routing addresses and rules (who is verified), Email Sending analytics (every message sent, with delivered or bounced and the error), Email Routing analytics (mail received and forwarded or rejected), the Email Sending suppression list, and sending limits and reputation. Cloudflare keeps only a limited history, so the site shows the last 7 days. The Cloudflare key this needs must live in Cloudflare secrets, never in a file or on the page.
Rule for the build: nothing goes into the live Worker until Calvin says "go live".

## Still to build in the sandbox
- Refresh step: copy the newest live code into the sandbox before each round of changes
- Fake pictures anywhere else staff show (District Day)

## Open items outside the sandbox
- App icon: Calvin has not picked a concept (badger set 1 to 4)
- Grok: clear the 2 stuck "waiting for Google" items in the Worker outbox
- Back up readable Worker source into GitHub (it is not in GitHub today)
- Remove Google-only code inside the Worker (riskiest, last, may skip)
- Announcement pictures: scrapped for now
- Project doc claude/working-agreements.md is out of date

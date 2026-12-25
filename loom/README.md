# The Loom — project reference

## Canonical location

- GitHub repository: https://github.com/chriscranesbluescreenofdeath/chriscranesbluescreenofdeath.github.io
- Dashboard source: `loom/index.html` on the `main` branch
- Live dashboard: https://chriscranesbluescreenofdeath.github.io/loom/
- Main site `index.html` is Oliver's recruiting site, not The Loom.

## Data architecture

- The Loom is a GitHub Pages static site that reads project tracker data through published CSV feeds, configured in The Loom — Master Registry: https://docs.google.com/spreadsheets/d/13_gjX1xHgJsO4iL0fAZ3Jzp3vATS-u_Y-IMsLUagQEo/edit
- Personal tracker: https://docs.google.com/spreadsheets/d/1ZL80iKDwNCRDo3SRdPeYg1JKbSlyfhpwUKjKWO51D1c/edit
- R2DX recruiting tracker: https://docs.google.com/spreadsheets/d/1lcGTcAS3Tb6lKkyCqJ8VBn3wu9wjHvZaGHPHdzD55a4/edit
- Humanaut tracker: https://docs.google.com/spreadsheets/d/1V3aD7mDJf9qfIcbV_1CChzdb-XqLq7lsOhHx8kqOtFQ/edit
- Designer and Architect outreach tracker: https://docs.google.com/spreadsheets/d/1d7b115EtSw0Rh5C1FpwnSA1qa8ipTJlzhuvd8ov4Kp8/edit

## Current dashboard direction

- Horizontal domain navigation (Overview, CCFA, R2DX, Family, Personal), with consistent per-domain sections and independent filtering.
- The Overview should include an upcoming seven-day agenda at its bottom. Read connected Google Calendar, omit everyday recurring routines (e.g., Ava school drop-off), retain nonroutine appointments and meaningful calendar events, and flag overlaps.
- Do not expose private calendar credentials or OAuth tokens in client-side HTML or published CSV. A private Calendar integration needs an authenticated backend or a deliberate published/sanitized calendar feed.

This file is the durable project pointer for future sessions. Read it before changing The Loom.
## Calendar integration (implemented November 4, 2026)

- `loom/calendar.js` adds an **Upcoming this week** section before the footer in `loom/index.html`.
- It reads the signed-in user's accessible Google Calendars in the browser with Google Identity Services (`calendar.readonly`) and Google Calendar API. It displays a rolling 7-day agenda, links to original events, excludes routine daily school-drop-off activities, and flags overlapping timed events.
- **One-time setup required**: create a Google Cloud OAuth 2.0 **Web application** client, enable Google Calendar API, configure OAuth consent/test user, and authorize JavaScript origin `https://chriscranesbluescreenofdeath.github.io`. In the dashboard click **Settings**, enter the client ID, save, then click **Connect Google Calendar**. Authorization is per browser/session and may need refreshing.
- Calendar access granted to ChatGPT does **not** authorize a separately hosted static GitHub Pages site.
- The OAuth client ID is saved in the local browser only. Access tokens are kept in memory and event data is never committed to GitHub or written to published Sheets. Do not put OAuth client secrets or private ICS feed URLs in this repository.
- This integration is deployed in source but cannot display live events until OAuth has been configured and authorized by the owner. Test Google Cloud OAuth consent settings before announcing end-to-end completion.

## Mandatory daily action UX (November 15, 2026)

- Read [DAILY_ACTION_SKILL.md](DAILY_ACTION_SKILL.md) and Master Registry **Gateway** / **Status Rules** before changing LOOM daily reviews or the dashboard.
- Each visible action is a single short outcome/next-step headline. Full narrative, evidence, subtasks and links live in the collapsed **Details** panel; mobile and desktop lists cannot wrap into multi-line paragraphs.
- All four weekday automations (8 AM, 11 AM, 2 PM, 5 PM) have short prompts invoking the versioned [Daily Review Runbook v2](DAILY_ACTION_SKILL.md) with an explicit mode. Keep detailed logic only in that runbook; update all four only when changing the runbook path/version, not for every new exception.

## Single-entry LOOM write protocol (November 15, 2026)

- Read [WRITE_ACTION_SKILL.md](WRITE_ACTION_SKILL.md) for any new or revised action, parent/subtask classification, tracker write, or inbox reconciliation.
- **Family** has a dedicated, private [Family Action Tracker](https://docs.google.com/spreadsheets/d/1GI3t9C279FvJVw5Izg0vDdAR-GwZknGqCCDeLOHLP1E/edit). Family records must not be copied into public CSV; the dashboard has a Google-authorized Family connection control.

## CCFA concept backlog and brief references (December 25, 2026)

- CCFA → Briefs is the durable UX index for project briefs and early art-practice concepts, including ideas without an active project or deadline. Keep the editable brief in its authoritative private location and register a concise title and stable authorized-access link in `briefLinks` in `loom/index.html`.
- When Christopher requests a concept or development brief be tied to LOOM, update the existing reference rather than creating duplicate documents or actions. Add a brief descriptor when useful to distinguish a concept backlog entry from an active project brief. References do not affect priority, action counts or Today.
- The dashboard repository is public. Publish only deliberately requested titles and links to access-controlled originals, never private brief content, credentials, signed transfer links or unapproved sharing changes.

- For a brief with a private HTML/interactive companion, use the private interactive brief as the primary reference and retain the original document as its optional fourth-field archive URL. Keep the concept indexed once, not as two projects. Optical Halo is the first such example; its interactive studies are qualitative rather than optical validation.

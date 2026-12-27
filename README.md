# Planner

A study planner: what to do today, what to solve again, and how it's going.

It's a plain web page with no build step and no server of its own.

- `plan.bin` holds the plan. It's encrypted, so the page only opens with a private link.
- `app.js` works out each day and draws the pages.
- `own.js` opens the plan and keeps progress in step between devices. Progress is encrypted on the device before it's sent.
- `sw.js` keeps the planner working offline.

Fonts: Barlow and Barlow Condensed, under the SIL Open Font License. Its text is at the top of `fonts.css`.

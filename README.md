# ServiceFlow

**A CRM for field service teams — jobs, crew schedule, clients and invoices in one place.**
Built as a portfolio project around a fictional landscaping company, GreenLeaf Landscaping.

[![CI](https://github.com/pixeldev-lab/serviceflow-crm/actions/workflows/ci.yml/badge.svg)](https://github.com/pixeldev-lab/serviceflow-crm/actions/workflows/ci.yml)

### [▶ Open the live demo](https://serviceflow.holorift.party)

No sign-up. Every visitor gets a private copy of the demo data for 24 hours: change anything,
then reset it whenever you like.

![ServiceFlow dashboard in the dark theme](.github/readme/dashboard-dark.png)

## See it in action

Drag a job to a crew on the schedule, complete another one, invoice it and record the payment.
The dashboard revenue updates.

![Scheduling, completing, invoicing and payment on desktop](.github/readme/desktop.gif)

On phones the same app is built for touch: cards instead of tables, filters in a bottom sheet,
the schedule as a day-by-day agenda.

<table>
  <tr>
    <td width="25%"><img src=".github/readme/phone-dashboard.png" alt="Dashboard on a phone" /></td>
    <td width="25%"><img src=".github/readme/phone-jobs.png" alt="Jobs list on a phone" /></td>
    <td width="25%"><img src=".github/readme/phone-schedule.png" alt="Day agenda on a phone" /></td>
    <td width="25%"><img src=".github/readme/phone-job.png" alt="Job details on a phone" /></td>
  </tr>
</table>

## Screens

<table>
  <tr>
    <td width="50%"><img src=".github/readme/schedule.png" alt="Weekly schedule by crew" /><br /><sub><b>Schedule:</b> a week by crew. Drag jobs between days and crews, or click an empty slot to plan one.</sub></td>
    <td width="50%"><img src=".github/readme/jobs-board.png" alt="Jobs board by status" /><br /><sub><b>Jobs board:</b> move work through its statuses by drag and drop.</sub></td>
  </tr>
  <tr>
    <td><img src=".github/readme/jobs-list.png" alt="Jobs list with filters" /><br /><sub><b>Jobs list:</b> search, filters and sorting saved in the link, bulk actions, CSV export.</sub></td>
    <td><img src=".github/readme/job-details.png" alt="Job details with photos and status history" /><br /><sub><b>Job:</b> services, crew notes, before and after photos, status history.</sub></td>
  </tr>
  <tr>
    <td><img src=".github/readme/invoice.png" alt="Paid invoice in the light theme" /><br /><sub><b>Invoice</b> (light theme): a print-ready document. Send it, mark it paid, undo the payment.</sub></td>
    <td><img src=".github/readme/client.png" alt="Client with lifetime value, job history and properties" /><br /><sub><b>Client:</b> lifetime value, job history, invoices and properties.</sub></td>
  </tr>
</table>

## Highlights

- **Your own sandbox.** The first visit creates a private copy of the demo data, dated around
  today: jobs for this morning, overdue invoices, months of revenue. Nobody else sees your
  changes, "Reset data" brings the original back, and the copy is deleted after 24 hours.
- **Changes feel instant.** Status changes and drag and drop update the screen before the
  server answers. If the server refuses, only that job goes back, with a message saying why.
- **Every state is designed.** Loading skeletons, empty states with illustrations, errors with
  Retry, a guard against losing unsaved changes, and friendly screens for an expired demo or a
  busy server.
- **Made for phones and touch tablets.** Cards with endless scrolling, bottom-sheet filters,
  a day agenda instead of a week grid, and long press to drag.
- **Keyboard and screen readers.** A skip link, focus moved to the page heading after
  navigation, visible focus rings, announced drag and drop, and WCAG AA contrast in light and
  dark themes.
- **Lists you can share.** Filters, sorting and the page live in the link, so it opens the same
  view for anyone; an old or broken link opens the list with defaults instead of an error.
  Global search with <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd>.
- **Business rules hold everywhere.** Allowed status transitions, warnings before
  double-booking a crew, one invoice per job: the browser and the server check the same rules.
- **Tested and deployed automatically.** Unit and component tests cover the logic and the
  forms, end-to-end tests run the key flows in a real browser, and every push to `main` is
  checked and deployed.

## Tech stack

React 19 · TypeScript (strict) · Vite · Ant Design 6 · React Router · Recharts · Vitest ·
Testing Library · Playwright · GitHub Actions

| Choice                                  | Why                                                                                         |
| --------------------------------------- | ------------------------------------------------------------------------------------------- |
| Ant Design with custom theme tokens     | Accessible controls with a look of its own; light and dark themes from one set of tokens    |
| CSS Modules                             | Layout and custom parts without global CSS clashes                                          |
| TanStack Query, no Redux or other store | Server data with caching and optimistic rollback; list state lives in the URL               |
| zod                                     | One schema checks the form, the URL and the API request                                     |
| dnd-kit                                 | Mouse and long-press touch with screen reader announcements; a Move dialog for the keyboard |
| Cloudflare Workers + D1 (SQLite)        | The app and the API from one Worker with plain SQL, on the free plan                        |

## Architecture

```mermaid
flowchart LR
  B["Browser<br/>React app"] -- "/api/* + workspace cookie" --> W["Cloudflare Worker<br/>router → services"]
  B -- "static files" --> W
  W -- "SQL scoped by workspace_id" --> D[("D1<br/>SQLite")]
  C["Hourly cron"] --> W
  W -. "deletes expired workspaces" .-> D
```

- **Workspaces.** The first request sets an HttpOnly cookie and copies a template into a new
  workspace with a few `INSERT … SELECT` statements; every query is scoped by `workspace_id`,
  and workspace creation is rate-limited per IP.
- **One contract.** `shared/` holds the types, zod schemas and business rules imported by both
  the React app and the Worker.
- **Fresh demo data.** A deterministic generator stores dates as working-day offsets, turned
  into real dates when a workspace is created.

## Run locally

Requires Node.js 24 (see `.nvmrc`). No Cloudflare account is needed: D1 runs as a local SQLite
file.

```bash
npm install
```

```bash
npm run db:reset
```

```bash
npm run dev
```

Open http://localhost:5173.

| Command                                | What it does                                                        |
| -------------------------------------- | ------------------------------------------------------------------- |
| `npm run dev`                          | App and Worker together with a local D1 database                    |
| `npm run db:reset`                     | Recreates the local database: migrations + demo template            |
| `npm test`                             | Unit and component tests (Vitest)                                   |
| `npm run test:e2e`                     | End-to-end tests (Playwright; own server and database on port 5198) |
| `npm run lint`, `npm run format:check` | ESLint and Prettier                                                 |
| `npm run build`                        | Type-check and production build                                     |

## Credits

- Photos from [Unsplash](https://unsplash.com) under the Unsplash License; authors are listed in
  [`public/images/CREDITS.md`](public/images/CREDITS.md).
- [Inter](https://rsms.me/inter/) typeface, SIL Open Font License 1.1.
- The company, people, addresses and contacts in the demo are fictional.

## License

All rights reserved: the code is published to show the author's work. See [LICENSE](LICENSE).

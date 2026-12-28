# AppReview

A local functional-review workspace for documenting application behavior, findings and assessment reports. Built with Node.js, browser JavaScript, CSS and SQLite without package dependencies.

## Run locally

Install Node.js 24 or newer. From this directory run

```powershell
node server.js
```

Open http://127.0.0.1:3000. The default personal workspace starts without fictional projects. Open the account menu to switch to the separately labeled demo workspace. The public product page is available at http://127.0.0.1:3000/?welcome.

The server creates `data/appreview.sqlite` automatically. Set `PORT` to change the port or `APPREVIEW_DATA_DIR` to choose another data directory.

```powershell
$env:PORT = "3001"
node server.js
```

## Try a review

1. Select **Submit project** and complete the four steps.
2. Open the project from **Projects**.
3. In the local admin workspace, select **Manage review** to change its status and assign a reviewer.
4. Use **Run snapshot checks** with a supplied static HTML sample. The browser checks labels, image alternatives, button names and mobile overflow in a local preview.
5. Use **Compare results** to compare supplied expected and observed text, or **Record test** for a manual observation.
6. Add findings with reproduction steps and optional image evidence.
7. Publish a report. The published report retains a snapshot of its findings and results. Use **Print / save PDF** to export through the browser.
8. Request a retest from the project page.

The project page shows three stages: define scope, review behavior and publish a report. Use **Test plan** to select applicable checks and identify critical ones. Link recorded results to planned checks. Readiness is calculated from the latest linked outcomes and unresolved findings, with incomplete coverage explicitly reported.

Computer facts appear every two minutes and can be hidden in Settings. Theme preferences are stored per account in the browser. Automatic theme rotation pauses during project reviews, report browsing and dialogs. All features are currently free. No subscriptions or payments are collected.

The account menu offers local registration, sign-in, sign-out, profile settings and the demo workspace. Admins can change registered users' roles and manage catalog entries. A reviewer sees projects assigned to their account.

## Assessment capabilities and limits

The snapshot checks actually inspect the supplied static HTML in a sandboxed local preview. They do not execute the submitted application, follow its navigation, test backend services or certify accessibility. A local rendering benchmark measures baseline, increased preview workload and recovery in the browser, with a stop control. Its results do not represent server capacity or production stress performance.

The catalog covers frontend, backend behavior, forms, accessibility, responsive layouts, journeys, performance, data accuracy, recovery, AI quality, consent and compatibility. Most categories currently require manual observations. Exact text comparison is a basic deterministic check, not a general-purpose test runner.

Project documentation and account availability are collected as text references. Do not paste credentials or real customer data. Screenshot attachments are supported on findings. Reports can describe unassessed areas, and demo data is labeled as fictional.

Full remote browser automation, documented API integration, server load testing, secure document exchange, automated test scheduling, email delivery and production deployment are not implemented. The platform cannot identify every flaw. Cybersecurity assessments are outside its scope.

## Development

```powershell
node --test
```

The integration test starts an isolated server with a temporary SQLite directory and verifies workspace separation, submission, test plans, comparison, finding creation, report snapshots, retest requests and registration. Unit tests cover readiness rules. The temporary directory is retained by the test runner.

## Architecture

- `server.js` serves the UI and JSON API, manages sessions and persists records in SQLite.
- `assessment.js` calculates readiness from planned checks and findings.
- `index.html`, `style.css` and `app.js` implement the responsive single-page workspace and local preview checks.
- SQLite tables store users, sessions, projects, typed review records, catalog entries, activity and migration versions.
- Reports created after the initial demo seed retain their assessment snapshot. The sample report uses the demo project's recorded results.
- The API filters project visibility by account role and assignment.

## Local demonstration only

The server binds to the loopback address. The freely accessible demo workspace has administrator privileges so you can explore all workflows. Do not expose this instance to the internet or use it for confidential client information. A production release requires a separately designed deployment and operational review.

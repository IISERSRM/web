# Student-run Mess · IISER Mohali

Responsive, build-free GitHub Pages website. Maintained by [Aditya (MS23)](https://linkedin.com/in/adityaprakash19) on behalf of Student-run Mess.

## Preview

Open `index.html` in a browser, or run `python3 -m http.server 8000` from this folder and visit http://localhost:8000. The included menu is transcribed from the supplied 15–21 December PDF; the year was assumed to be 2026 (15 December = Tuesday, 21 December = Monday). Review this mapping and the normalized dish names before publication. The included menu repeats weekly; it does not expire at month end. No build or package installation is needed. The preview is read-only until Firebase is configured. A confirmed empty database will show “Menu awaiting update” until you publish. Service workers and installation require HTTPS or localhost, not a direct file preview.

## Deploy on GitHub Pages

1. Create a public GitHub repository, e.g. `srm-menu`. Upload the **contents** of this folder to `main`, including `.nojekyll`.
2. In repository Settings → Pages, select Deploy from a branch → `main` → `/ (root)` → Save.
3. Enable Enforce HTTPS when available. Your URL will be similar to `https://YOUR_USERNAME.github.io/srm-menu/`. All file paths are relative, so repository subpaths work.
4. Connect Firebase as described below. The read-only website works before connecting Firebase.

Official guide: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Firebase setup (one time)

See [SETUP.md](SETUP.md) for the beginner-friendly checklist, troubleshooting and launch tests.

1. Create a Firebase project at https://console.firebase.google.com/ (preferably controlled by SRM or an institutional account). Add a Web app. Copy its Firebase configuration into `config.js`, replacing the placeholders. Web app configuration is public; never commit private keys, passwords or service account credentials.
2. Authentication → Sign-in method: enable Google and select a project support email. Authentication → Settings → Authorized domains: add `YOUR_USERNAME.github.io` (hostname only, not repository path) and `localhost` for local testing. Sign-in uses a popup.
3. Create a Cloud Firestore database in production mode. In Firestore → Rules, replace the rules with the entire `firestore.rules` file and publish. Alternatively, with the Firebase CLI installed and logged in, run `firebase deploy --only firestore:rules --project YOUR_PROJECT_ID`.
4. Firestore → Data: create collection `admins`, with one document per authorized Google email. Document ID must equal the exact verified sign-in email, e.g. `admin1@example.com` (replace this placeholder with a real authorized account). Add `enabled` as a **boolean** set to `true`. To revoke access, set it to `false` or delete the document. Only project owners manage this allowlist through Firebase Console; website clients cannot modify it. Rules check the allowlist on every write.
5. Commit updated `config.js` to GitHub. Visit your published site → Manage → Sign in with Google. Load example, review, select today's date and publish the first official menu. No other database documents need to be manually created.
6. Manage → Announcements & feedback: the supplied feedback form (https://forms.gle/XniVGdXLn8MBM8FD9) is already configured as the default in `config.js`. Administrators can replace it with another HTTPS link and save, or clear it to hide the feedback link. The leave form is already linked; its own Google Forms settings must enforce student email access if required.

Firebase docs: https://firebase.google.com/docs/web/setup and https://firebase.google.com/docs/auth/web/google-signin. The modular CDN SDK is pinned to version 13.5.1 from the official web setup documentation. Firebase usage is subject to its quotas; review usage for a campus deployment.

### Verify before announcing the site

- In a private window, verify the public menu requires no login.
- Sign in with an allowlisted account, publish a test menu, refresh the student view and check history.
- Sign in with a non-allowlisted account and verify no editor is available. Use Firestore Rules Playground/emulator to confirm direct writes to `menus`, `public/settings`, `history`, and `admins` are denied. Disable an allowlist entry and verify the online administrator panel disappears and direct writes are denied. An offline browser may temporarily show cached UI, but it cannot bypass server rules.
- After an online visit, disconnect and reload; verify cached menus and stale-data warning. Admin publishing requires an internet connection.

## Menu behaviour

- Seven weekday menus repeat indefinitely until another effective date takes over. This assumes a single weekly cycle for the monthly menu, not a distinct four-week rotation.
- Each publication is keyed by effective date in IST. The latest effective date not after the requested day wins. Future menus take effect at midnight IST. Publishing today retains already scheduled future changes; cancel unwanted future schedules separately.
- Student navigation is limited to today and the next six days. At 9:45 PM the featured meal becomes tomorrow's breakfast. Manual meal browsing stays selected until returning to the current meal or navigating home. Past dates are not selectable.
- Automatic cutovers: 09:45, 14:45 and 21:45 IST. Status is upcoming, serving, limited availability in the last 30 minutes, or ended. The browser checks every 10 seconds and on visibility changes. All H5/H7 items remain visible with labels.

### Publish a new menu

1. Attach the new PDF to an LLM and copy the prompt in Manage → Convert your menu PDF.
2. Confirm month/year and effective date if needed. The prompt requests correct table mapping, merged-cell reading, basic typo correction, and all hostel labels and accompaniments. For a still-unrecognized or ambiguous dish, the LLM should quote the source, identify the date and meal, suggest plausible names where possible, and wait for your confirmation before outputting JSON.
3. Paste JSON or upload a `.json` file. Validate & preview all 21 meals. Compare against the original PDF: schema validation cannot detect plausible but inaccurate LLM transcription or semantic dish ordering. Check the priority order too: vegetarian mains (primary, then secondary), non-vegetarian mains (including H5), dal/pulses, roti/rice, sides, desserts/fruit, then routine extras. If dal is the only vegetarian main, it precedes the non-vegetarian main. The website preserves array order within its main list and routine accompaniments group; it does not automatically classify dishes. Previously published menus are unchanged until republished.
4. Select the effective date and Publish. Today's publication takes effect immediately; a future publication is scheduled. Cancel future publications from Scheduled menus.
5. To roll back, load a previous version in Revision history, review and republish for today or a future date. The UI displays the latest 100 history records, including saved previous versions where available, plus the bundled sample.

`sample-menu.json` is an example. Exact top-level fields: `schemaVersion` (1), `title`, `effectiveDate` (YYYY-MM-DD), `days`. Each weekday key (`mon`, `tue`, `wed`, `thu`, `fri`, `sat`, `sun`) contains `breakfast`, `lunch`, and `dinner` arrays of 1–30 non-empty strings, each at most 160 characters.

## Security and data

- `menus/{YYYY-MM-DD}`: public menu schedules, no admin identity. Older schedule documents remain public in the database but no past-date UI is provided. `public/settings`: public announcement, optional end date and feedback URL.
- `admins/{exact-email}`: owner-managed allowlist. Only verified Google sign-in users may read their own record; no client may write it. Database rules authorize every edit.
- `history/{auto-id}`: private admin-only revision snapshots and actor emails. Publication/cancellation and history creation are atomic transactions in the app. History is append-only to clients. The detailed schema and effective-date constraints are client-side; rules enforce authorization, basic document shape/size and server timestamps, not every food string or a mandatory history record for direct API writes. Authorized administrators and project owners are trusted. A trusted Cloud Function would be needed for tamper-resistant audit enforcement against authorized clients.
- Public menu and settings are cached locally; the offline banner reports last sync time. An unconfigured preview or a device that has never synced may show the bundled sample with an explicit label. After the first successful menu sync, an empty or future-only database shows “Menu awaiting update”; it does not silently fall back to the sample. No student login or submissions are collected; leave and feedback are external forms. No analytics or tracking code.
- This implementation listens to all published menu documents to simplify rollover; archive old schedules through a project owner if needed, retaining the currently effective schedule.

## Leave policy

Regular month: up to 8 days; full refund for up to 4; 70% of **all** leave days for 5–8. Mid-semester-break month: up to 12 days; full refund for up to 8; 70% for 9–12. Minimum 2 days per leave; apply at least 2 days before start using the student email. Form: https://forms.gle/W3khvvvV32hCUsSGA. No refund calculator because the per-day rate and month-boundary policy were not supplied.

## Maintenance and tests

- `index.html`, `styles.css`, `app.js`: UI; `core.js`: date, recurrence and validation; `firebase-client.js`: Firebase; `config.js`: project and feedback settings; `seed.js` and `sample-menu.json`: fallback; `sw.js` and `manifest.webmanifest`: PWA/offline.
- Run `node tests/core.test.cjs` (Node 18+). Tests cover meal switching, availability boundaries, calendar rollover, recurrence, effective dates and JSON validation. The current revision also passed Chromium checks using an inline rendering of the source and a simulated backend (mobile widths, meal switching, forms, publishing UI, settings protection and revocation). Real Firebase Auth, transactions, Security Rules and service-worker installation require a configured project or a suitable local server and were not live-tested.
- Increment the version suffix in `sw.js` when deploying changed static assets. The worker uses scope-specific, network-first caching for same-origin files with a five-second fetch timeout. Previously cached files remain available when a connection fails.
- For committee handover, grant appropriate Firebase/GitHub roles, add the new verified Google email, and revoke obsolete access.

## Interface and accessibility

Light mode uses off-white surfaces and deep violet; dark mode uses a true-black background with near-black cards and bright violet accents. The original logo is always backed by white. Theme selection is stored locally. Controls have visible keyboard focus, and the site honors reduced-motion settings. Today has only the primary meal and navigation; the weekly menu and leave policy have their own pages.

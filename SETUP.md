# SRM website: setup and launch

You need a GitHub account, a Google account that can create a Firebase project, and the exact email addresses of authorized mess administrators. Use committee-controlled accounts where possible. No Node.js, paid hosting, command-line tools, or build step are needed for normal setup. Firebase usage remains subject to the selected plan and quotas.

## 1. Preview locally

Extract the ZIP. Open `index.html` in a browser. The included December menu is labeled as sample data. It repeats weekly. A direct file preview does not support installation or Firebase login. For a local HTTP preview, run `python -m http.server 8000` in the extracted folder, then open `http://localhost:8000`.

## 2. Create the GitHub Pages site

1. Sign in at https://github.com and select **New repository**. Name it `srm-menu` (or your preferred name) and choose **Public**. Create the repository.
2. Select **Add file → Upload files** (or the upload link in an empty repo). Upload the contents of the extracted folder, not the ZIP or its enclosing folder. Keep `assets/` and `tests/` as directories. Include `index.html`, `styles.css`, `app.js`, `core.js`, `config.js`, `firebase-client.js`, `seed.js`, `sample-menu.json`, `manifest.webmanifest`, `sw.js`, `.nojekyll`, `firestore.rules` and the documentation. If your file picker hides `.nojekyll`, create an empty file with that exact name using GitHub's **Create new file** option (a plain empty or single-newline file is sufficient).
3. Commit to `main`. Go to repository **Settings → Pages**. Under Build and deployment, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save. Enable **Enforce HTTPS** once available.
4. Open the address listed in Pages settings, typically `https://YOUR_USERNAME.github.io/srm-menu/`. The menu will work in read-only sample mode. Do not publish the link to students as official until setup and verification are complete.

Official: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## 3. Create and configure Firebase

1. Open https://console.firebase.google.com and create a project (e.g. `srm-mess`). Analytics is optional and not needed. Start with Spark if available; watch Firestore usage and quotas.
2. From Project overview, select the web app icon (`</>`), register an app, and copy the `firebaseConfig` object from the SDK setup screen. Firebase Hosting is not necessary.
3. In **Authentication → Get started → Sign-in method**, enable Google, choose a support email, and save. In **Authentication → Settings → Authorized domains**, add only the Pages hostname, e.g. `YOUR_USERNAME.github.io` (not `https://`, the repo path or a trailing slash). Add `localhost` if you will test locally.
4. In **Firestore Database → Create database**, choose the Standard edition if offered, select a suitable location (choose carefully, as location is difficult to change later), and start in production mode. If the console prompts for a database ID, use `(default)`.
5. Open **Firestore → Rules**, replace all default rules with the entire contents of `firestore.rules` from the ZIP, and click **Publish**. Do not use public-write or test-mode rules.
6. Open **Firestore → Data → Start collection**. Collection ID: `admins`. Document ID: the exact Google email address of a real authorized admin. Add field `enabled` with type **boolean** and value `true`. Save. For each additional admin, add another document with their exact email. Example only:

   ```text
   admins/
     admin1@example.com
       enabled: true (boolean)
   ```

   The placeholder is not an authorized real account. Admin accounts are managed in the Firebase console, not in the website. Revoke access by setting `enabled` to false or deleting the document. Rules check the allowlist for every write.
7. On GitHub, open `config.js`, click the pencil, and replace the Firebase object with the configuration copied in step 2. Keep the surrounding `window.SRM_CONFIG` and default feedback URL. Example (replace ALL placeholder values with real values from Firebase):

   ```js
   window.SRM_CONFIG = {
     firebase: {
       apiKey: 'YOUR_REAL_API_KEY',
       authDomain: 'YOUR_PROJECT_ID.firebaseapp.com',
       projectId: 'YOUR_PROJECT_ID',
       storageBucket: 'VALUE_FROM_FIREBASE',
       messagingSenderId: 'VALUE_FROM_FIREBASE',
       appId: 'VALUE_FROM_FIREBASE'
     },
     feedbackUrl: 'https://forms.gle/XniVGdXLn8MBM8FD9'
   };
   ```

   A Firebase Web SDK config is intended for client use; it is not an admin credential. Never upload service-account JSON, passwords or private keys. Commit the change. If you later change static files, increment the `CACHE` version suffix in `sw.js` and commit that too.

Official: https://firebase.google.com/docs/web/setup · https://firebase.google.com/docs/auth/web/google-signin · https://firebase.google.com/docs/firestore/security/get-started

## 4. Publish the first menu

1. Reload the deployed site. Choose **Manage → Sign in with Google** using an allowlisted account. If the database has no published menu, the student-facing screen will say “Menu awaiting update” after syncing.
2. Choose **Load example** to review the bundled menu, or attach the actual PDF to an LLM with **Copy AI instructions**. The supplied sample assumes December 2026; verify the weekday mapping against the intended year before using it. Answer any LLM clarification questions about unrecognized or ambiguous dish names (review the suggested names), then paste/upload the final JSON and choose **Validate & preview**.
3. Check every dish, hostel tag, date and meal against the original PDF. Verify that vegetarian mains precede H5 non-vegetarian mains, then dal, roti/rice, sides, desserts/fruit and routine extras (if dal is the only vegetarian main, it comes before H5). Choose today as the effective date (or choose a future date) and click **Publish menu**. Accept the confirmation. Verify the official menu from a private browser window.
4. To change menus later, repeat the conversion, review and publishing steps. No GitHub changes are needed for routine menu updates. The weekly cycle remains in effect until another effective date takes over. Scheduled menus can be cancelled; previous versions can be loaded from history and republished.
5. Feedback is already set to the provided form. To post an announcement or replace the feedback form, use **Announcements & feedback** and Save. A blank feedback URL hides the link. If another admin changes settings during an edit, reload saved settings to review before overwriting them.

## 5. Before sharing the site

- Public visit: no sign-in required; correct menu, H5/H7 labels, dates, timings and leave/feedback links.
- Test one authorized account and one unauthorized Google account. The latter must not see the editor. Test Firestore Rules Playground or emulator with non-admin and unauthenticated users: writes to `menus`, `public/settings`, `history` and `admins` must be denied. Authorized client writes to `admins` must also be denied. Verify disabling an admin denies writes and hides the online editor.
- Test a real publication, a future scheduled change, cancellation, history restoration and announcements. Remove test changes before launch.
- After a successful online visit, go offline and reload. Check the cached menu and stale-data notice. Reconnect and verify live updates. Test installation from Chrome/Android and Safari/iOS (Share → Add to Home Screen).
- Open both Google Forms with an actual student email. Configure the leave form itself to restrict or collect verified student emails as appropriate; the website only links to the form and cannot select or enforce the Google account. Confirm feedback form permissions separately.
- Check quotas/usage in Firebase, and record repository and Firebase ownership for committee handover.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Pages 404 | Repository Pages settings, root `index.html`, branch and URL. |
| Sample menu still shown | `config.js` placeholders, deployed commit, connection, Firebase project ID and console status. |
| Menu awaiting update | First menu not published, or only future menus exist. Publish today's menu if appropriate. |
| Google sign-in unauthorized domain | Add exact Pages hostname to Authentication authorized domains. |
| Popup blocked | Allow popups or open the site in a normal browser rather than an in-app browser. |
| Signed in but not authorized | Exact email document ID, boolean `enabled`, Google provider, verified email, published rules. |
| Permission denied publishing | Check deployed rules, allowlist, correct project, effective date and JSON validation. |
| Old interface after deploy | Refresh, check the deployed commit, and ensure `sw.js` cache version changed. Close/reopen the installed PWA if needed. |
| Offline page not available | Visit online first over HTTPS; allow installation and caching. Direct file previews do not install service workers. |

## Known boundaries

The app assumes one weekly cycle repeating throughout the month. If a future PDF specifies different menus in multiple weeks, the LLM prompt asks which cycle to use instead of inventing a merged menu. Admin client validation is detailed, but server rules enforce the basic schema and authorization rather than every individual dish string or a mandatory audit record for direct API writes by a trusted admin. Live Firebase and service-worker testing must be performed during setup; the standalone browser tests simulate the backend and do not certify production security rules.

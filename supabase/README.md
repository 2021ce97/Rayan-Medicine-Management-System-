# Connect the pharmacy workspace

1. Open the Supabase project that matches `VITE_SUPABASE_URL`. Run the SQL in `migrations/202612020001_pharmacy_workspace.sql` once in the SQL Editor.
2. Under Authentication → Users, provision an email/password account for the pharmacy. Sign in with that account on each device sharing its records. Different accounts have separate workspaces.
3. In Vercel, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` to the Production environment and deploy the commit containing this integration. Use a Supabase publishable key in the frontend. Keep private database credentials out of Vercel's public Vite variables.
4. If you have existing records, sign in from the original browser, profile, and site address. On the home screen choose **Import browser records** before entering new records. This copies the browser's saved records to the empty workspace. The import does not clear the browser copy or merge separate browser histories.
5. Sign in on a second device with the same account and confirm it shows the same data. In an open workspace, the app checks for saved changes every five seconds and when the window regains focus.

The first sign-in creates an empty workspace. A revision check prevents stale writes from replacing changes saved by another device. If a conflict occurs, the app loads the latest records and asks you to verify and retry your change.

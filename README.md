# MyKhata — Personal Money Tracker

MyKhata helps you record money received (pocket money, family support, scholarship, gifts or other funds), track expenses, set a monthly budget and create savings goals. Currency: INR (₹).

## Included
- Email/password sign-up and login
- Google sign-in through Supabase OAuth
- Multiple independent user accounts
- Add and delete income/expense transactions
- Monthly spending budget
- Savings goal tracking
- Search and filter transactions
- Responsive layout and installable PWA shell
- Supabase SQL schema and Row Level Security (RLS)

## 1. Create and configure Supabase
1. Create a project at https://supabase.com/.
2. Open **SQL Editor**, create a new query, paste all of `backend/schema.sql`, and run it.
3. Open **Project Settings → API** (or **Data API / API Keys**, depending on the dashboard version).
4. Copy the Project URL and the anon/public or publishable key.
5. Open `config.js` and replace the two placeholder strings with those values.
6. In **Authentication → Providers**, enable Email. Choose whether email confirmation is required.
7. Add your deployed site URL to **Authentication → URL Configuration → Redirect URLs**.

**Security:** The anon/publishable key is intended for browser use when RLS is enabled. Never put your Supabase `service_role` key, database password, or Google OAuth client secret in this project or in GitHub.

## 2. Enable Google sign-in (optional)
1. In Google Cloud Console, create/select a project and configure the OAuth consent screen.
2. Create an OAuth Client ID for a Web application.
3. In Supabase **Authentication → Providers → Google**, enable Google and enter the client ID and client secret.
4. Copy the callback URL shown by Supabase into the authorised redirect URIs in Google Cloud.
5. Add your deployed website URL to Supabase's redirect URL allow-list.

Do not publish the Google client secret.

## 3. Publish with GitHub Pages
1. Create a GitHub repository named `mykhata`.
2. Upload the contents of this folder (not the ZIP file itself). Keep `index.html` at the repository root and include the `backend` folder.
3. In GitHub, open **Settings → Pages**.
4. Under Build and deployment, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
5. Wait for GitHub Pages to publish and open the site URL.
6. Add that exact site URL to Supabase Authentication URL Configuration and Redirect URLs.

## 4. Install on Android
Open the published site in Chrome. Use the browser menu and choose **Install app** or **Add to Home screen** if offered.

## Notes
- Supabase is required for accounts and cloud data. The app cannot save records until `config.js` is configured and the SQL has been run.
- The PWA caches the app shell only. Sign-in and database operations require an internet connection.
- Test with a small sample transaction before entering real records.
- This is a personal tracking tool, not a bank account or financial service.

# SkillQuest V3 preview setup

This branch adds the first V3 integration scaffold while preserving the original default branch.

## Arabic / English
- The language control is in the top bar.
- The initial translation map covers the main navigation, key actions, and several page labels.
- RTL layout is enabled when Arabic is selected.
- This is an initial translation pass, not yet a complete translation of every question, label, and message.

## Real accounts and cloud progress
Authentication requires a Supabase project; GitHub Pages alone does not provide user accounts or a database.

1. Create a Supabase project.
2. In Supabase Project Settings → API, copy the Project URL and the public anon/publishable key.
3. Copy `supabase-config.example.js` to a new file named `supabase-config.js`.
4. Put the Project URL and public anon/publishable key in that file. Never use a service_role key in browser code.
5. In Supabase SQL Editor, run `supabase-setup.sql`.
6. In Supabase Authentication settings, configure the site's allowed redirect URLs (your GitHub Pages URL and local development URL).
7. Enable email/password authentication and configure email confirmation as desired.

Until `supabase-config.js` is configured, the sign-in dialog intentionally reports that authentication setup is required. The example file is a template and does not contain credentials.

## Important progress note
The current frontend historically stored progress in browser localStorage. V3 adds a user-scoped Supabase progress table and sync hook, but account switching, conflict handling, and full end-to-end cloud persistence must be tested against a configured Supabase project before production use. Do not treat this preview as production-ready authentication yet.

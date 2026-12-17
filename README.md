# Crazy Minds – A little space for big ideas.

A minimal, mobile-first idea-sharing board for a circle of friends, built with HTML, CSS, JavaScript, and Supabase.

## Features

- **Simple interface:** Name, Your Idea, and a Post Idea button.
- **Interest confirmation:** After posting, asks *"Are you genuinely interested in working on this idea?"* with **"Yes, I'm interested!"** (`Interested`) and **"Just sharing an idea"** (`Idea only`).
- **Live shared feed:** Newest ideas first, automatically updated in real time via Supabase Realtime.
- **No login required:** Public circle-of-friends board backed by Supabase Row Level Security (RLS).

## 1. Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase dashboard and run the contents of [`supabase/schema.sql`](./supabase/schema.sql).
3. Go to **Project Settings → API** and copy your:
   - **Project URL** (`SUPABASE_URL`)
   - **anon / public key** (`SUPABASE_ANON_KEY`)
4. Paste both into [`config.js`](./config.js).

> **Security note:** Never put your `service_role` key in `config.js` or any frontend file. Only the public `anon` key should be used in browser code.

## 2. Local Preview

Serve the project folder with any static HTTP server:

```bash
npx serve .
```

or with Python:

```bash
python -m http.server 8080
```

## 3. Deploy to GitHub Pages

1. Push this repository to GitHub (make sure `config.js` contains only your public `SUPABASE_URL` and `SUPABASE_ANON_KEY`).
2. In your GitHub repository, go to **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, and save.

## 4. Deploy to Cloudflare Pages

1. Push this repository to GitHub.
2. In the Cloudflare Dashboard, go to **Workers & Pages → Create → Pages → Connect to Git**.
3. Select your repository and configure:
   - **Framework preset:** None
   - **Build command:** *(leave empty)*
   - **Build output directory:** `/`
4. Click **Save and Deploy**.

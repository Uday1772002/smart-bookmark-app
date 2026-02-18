# Smart Bookmark App

A simple, real-time bookmark manager built with Next.js (App Router), Supabase, and Tailwind CSS.

**Live URL:** [https://smart-bookmark-app-one-theta.vercel.app](https://smart-bookmark-app-one-theta.vercel.app)

---

## What it does

- Sign in with your Google account (no passwords to remember)
- Save bookmarks with a title and URL
- See your bookmarks update in real-time across tabs
- Delete bookmarks you no longer need
- Your bookmarks are private -- nobody else can see them

## Tech stack

| Layer | Tool |
|---|---|
| Framework | Next.js 15 (App Router) |
| Auth | Supabase Auth (Google OAuth) |
| Database | Supabase (PostgreSQL) |
| Real-time | Supabase Realtime |
| Styling | Tailwind CSS |
| Deployment | Vercel |

## Getting started

### 1. Clone and install

```bash
git clone <your-repo-url>
cd smart-bookmark-app
npm install
```

### 2. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the contents of `supabase-schema.sql`
3. Go to **Authentication > Providers > Google** and enable it:
   - You need a Google OAuth client ID and secret from [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
   - Set the authorized redirect URI to: `https://<your-project>.supabase.co/auth/v1/callback`
4. Go to **Settings > API** and grab your project URL and anon key

### 3. Configure environment variables

Create a `.env.local` file and fill in your values:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 4. Run it locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 5. Deploy to Vercel

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and import your repo
3. Add the environment variables in Vercel project settings
4. Deploy!
5. Add the Vercel URL to Google Cloud Console authorized redirect URIs
6. Add it to Supabase: **Authentication > URL Configuration > Redirect URLs**

## Problems I ran into and how I solved them

### Session management across server and client
Keeping auth in sync between Server Components and Client Components was tricky. Supabase stores sessions in cookies, but you need different client setups for each context. I created two Supabase client factories (server.ts and client.ts) plus middleware that refreshes tokens on every request.

### Real-time updates only showing your own data
Supabase Realtime broadcasts all changes by default. I added a filter on the subscription so each user only receives their own updates. Combined with Row Level Security on the database, this ensures complete privacy.

### Avoiding duplicate bookmarks in the UI
When adding a bookmark, the real-time subscription fires an INSERT event but the bookmark might already be in the list. I check for existing IDs before adding to prevent duplicates.

### Google OAuth redirect URI mismatch
The Supabase callback URL must be listed in the Google OAuth app's authorized redirect URIs. Easy to forget during initial setup.

## Project structure

```
src/
  app/
    auth/callback/route.ts   - handles OAuth redirect from Google
    bookmarks/page.tsx        - main bookmarks page (server component)
    login/page.tsx            - login page with Google sign-in
    page.tsx                  - root redirect
    layout.tsx                - app shell
    globals.css               - base styles
  components/
    AddBookmarkForm.tsx       - form for creating bookmarks
    BookmarkList.tsx          - displays bookmarks with real-time updates
    LogoutButton.tsx          - sign-out button
  lib/
    supabase/
      client.ts               - browser-side Supabase client
      server.ts               - server-side Supabase client
    types.ts                  - TypeScript types
```

## License

MIT

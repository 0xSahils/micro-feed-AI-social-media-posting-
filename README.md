# Microfeed

A tiny micro feed built with Next.js (App Router) + TypeScript + Supabase.

## Repo

GitHub: https://github.com/yourname/microfeed (replace with your repo URL)

## Setup

1. Create a Supabase project and set up tables (SQL below).
2. Create `.env.local` from `.env.example` and fill values:

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
# Optional DB URL for local tools (not required to run):
# SUPABASE_URL=postgresql://...

# AI keys (use at least one)
GEMINI_API_KEY=...   # preferred
# OPENAI_API_KEY=
# PERPLEXITY_API_KEY=
```

3. Install and run:

```
pnpm i # or npm i / yarn
pnpm dev
```

Open http://localhost:3000

## Database schema (run in Supabase SQL editor)

```
-- auth.users is given
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  created_at timestamptz default now()
);

create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references profiles(id) on delete cascade,
  content text not null check (char_length(content) <= 280),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists likes (
  post_id uuid references posts(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (post_id, user_id)
);

-- row level security
enable row level security on profiles;
enable row level security on posts;
enable row level security on likes;

-- profiles: read all, write self
create policy "read profiles" on profiles for select using (true);
create policy "upsert self profile" on profiles
for all using (auth.uid() = id) with check (auth.uid() = id);

-- posts: read all; insert/update/delete only own
create policy "read posts" on posts for select using (true);
create policy "insert own posts" on posts for insert with check (auth.uid() = author_id);
create policy "update own posts" on posts for update using (auth.uid() = author_id);
create policy "delete own posts" on posts for delete using (auth.uid() = author_id);

-- likes: read all; like/unlike as self
create policy "read likes" on likes for select using (true);
create policy "like" on likes for insert with check (auth.uid() = user_id);
create policy "unlike" on likes for delete using (auth.uid() = user_id);
```

### Seed (optional)

After you sign in once (so your auth user exists), create your profile row:

```
insert into profiles (id, username) values ('<your-auth-user-id>', 'yourname');
```

## Design notes

I used route handlers in `app/api/*` instead of server actions. This keeps the server logic in small REST-style endpoints and makes it easy to reason about auth (Supabase server client) and testing. The client does simple fetches with small hooks. Validation happens on the server with Zod. I kept the UI logic light.

For errors, API endpoints return JSON with messages and proper status codes. On the client I disable buttons while pending and keep messages simple. Optimistic behavior is applied to like/unlike by toggling local state immediately. Create uses a simple refresh after success (could be expanded later to do full optimistic insert).

Pagination is cursor-based using `created_at` in descending order. It fetches `limit + 1` and returns a `nextCursor` when there are more items. RLS is enabled on all tables; policies assume users can read everything but write only their own posts/likes/profiles.

## Tradeoffs / timeboxing

- I skipped image generation because I don’t have a paid API key. I kept text-only posts and the AI suggest uses Gemini if you add a key.
- Like counts are not shown to avoid extra aggregation queries; focus is on like/unlike state and optimistic UX.
- Cursor uses `created_at` only, which may have rare duplicates on identical timestamps; fine for now.
- Styling is minimal to save time.

## Scripts

- `pnpm dev` - run locally
- `pnpm build` - production build
- `pnpm start` - start production server

## Deploy (Vercel)

1. Push this repo to GitHub.
2. Import the repo in Vercel.
3. Framework preset: Next.js
4. Env vars (Project Settings → Environment Variables):
   - NEXT_PUBLIC_SUPABASE_URL
   - NEXT_PUBLIC_SUPABASE_ANON_KEY
   - GEMINI_API_KEY (optional)
5. Deploy. Vercel will build and start automatically.

## Deploy (Render)

1. Push this repo to GitHub.
2. Create a new Web Service → Build and deploy from GitHub.
3. Runtime: Node, Build Command: `npm install && npm run build`
4. Start Command: `npm run start`
5. Environment → Add:
   - NEXT_PUBLIC_SUPABASE_URL
   - NEXT_PUBLIC_SUPABASE_ANON_KEY
   - GEMINI_API_KEY (optional)
6. Instance type: free or as needed. Create Web Service.

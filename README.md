# Cadence — Content calendar and posting agent

Cadence is a weekday planner for a small studio. A creator picks a topic and a channel. The planner names the next weekday that channel is still empty and fills the channel template with the topic, the audience, and the channel name. Marking a post posted only changes the status in this app. There is no social network API and no auto-posting.

The public journal, pricing, and testimonials are a separate marketing site. They are not the posts on a creator's calendar.

## Stack

Next.js 15 App Router, TypeScript, Tailwind CSS, ESLint, Prisma, SQLite, bcryptjs, and jose (httpOnly JWT). No paid APIs.

## Setup

```bash
cd apps/content-calendar-agent
npm install
npx prisma db push
npx prisma db seed
npm run dev
```

Copy `.env.example` to `.env` if you are starting clean. `JWT_SECRET` must be at least 32 characters. The database file is `prisma/dev.db`.

Process the queue from the shell:

```bash
npm run jobs
```

Or use **Run due jobs** at `/admin/jobs`. Both paths run `POST_DRAFT`.

## Sign-in

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@contentcal.test | Admin12345! |
| Editor | staff@contentcal.test | Staff12345! |
| Creator | user@contentcal.test | User12345! |

The seeded studio is North Room. Mira Chen's calendar covers the weekdays from Monday 30 Nov 2026 through Friday 11 Dec 2026: blog, Monday letter, LinkedIn note, and caption card, with statuses idea, drafted, approved, and posted. A pending `POST_DRAFT` job will fill the next empty Studio blog weekday for the weekly-letter topic when you run the queue. `drafterEnabled` starts on.

## How a draft is written

A channel template must contain `{topic}`, `{audience}`, and `{channel}`. `{angle}`, `{kind}`, and `{date}` are optional. The drafter replaces those tokens and saves a post with status `drafted`. If the setting `drafterEnabled` is `false`, the job fails and the planner will not save a generated draft. You can still type a post by hand.

A slot is one creator, one channel, and one weekday (Monday–Friday, 12:00 UTC). The same channel cannot occupy that weekday twice.

## Permissions

Permissions are rows on each role. Admins pass every check so the studio cannot lock itself out, and their role row still stores the full set. Editors have every permission except `users.delete` and `roles.write`. Creators have `posts.read.own` and `posts.write.own`. Shared topics are visible to creators. Personal topics stay with their owner.

## Routes

Public: `/`, `/features`, `/about`, `/pricing`, `/blog`, `/blog/[slug]`, `/contact`, `/login`, `/register`, `/privacy`, `/terms`, `/forbidden`, `/server-error`.

Studio: `/dashboard`, `/calendar`, `/planner`, `/posts`, `/topics`, `/channels`, `/notifications`, `/profile`, `/settings`.

Desk: `/admin` plus posts, channels, topics, jobs, users, roles, notifications, messages, audit, blog, content, media, and settings. Post CSV: `/api/posts/export`.

Runtime errors render through `error.tsx`. There is no `/500` route.

## Honest gaps

- Plans are published prices only. There is no card checkout.
- The media register stores paths such as `/media/week-grid.svg`. It does not accept a binary upload.
- Notifications stay in the app. No email is sent.
- One SQLite file. A new creator starts with an empty calendar and can use the shared topics.
- The drafter fills a template. It does not call a language model.
- Weekdays are calculated in UTC.
- Marking posted does not publish to a blog, inbox, or social network.

## Contact
Imran Ahmed
Email: me@imrandev.bd
GitHub: https://github.com/imranbru99

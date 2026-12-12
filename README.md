# LMS Platform

[![CI](https://github.com/webafsanakeya/lms-platform/actions/workflows/ci.yml/badge.svg)](https://github.com/webafsanakeya/lms-platform/actions/workflows/ci.yml)
[![E2E](https://github.com/webafsanakeya/lms-platform/actions/workflows/e2e.yml/badge.svg)](https://github.com/webafsanakeya/lms-platform/actions/workflows/e2e.yml)

A full-stack learning platform built with Next.js, TypeScript, Prisma 8 and PostgreSQL. Students enroll in courses, read lessons and track their progress; instructors create, edit and publish courses and write lessons in Markdown; admins manage roles. It has secure authentication, role-based access and a neo-brutalist interface with 3D motion.

**Live demo:** https://lms-platform-mu-ten.vercel.app

**No sign-up needed:** use the **Try as a student** and **Try as an instructor** buttons on the home page. The demo accounts are shared, so their data may change.

<p>
  <img src="docs/home.png" alt="Home page" width="49%">
  <img src="docs/catalog.png" alt="Course catalog" width="49%">
</p>
<p>
  <img src="docs/course.png" alt="Course page with lessons and progress" width="49%">
  <img src="docs/lesson.png" alt="Lesson page written in Markdown" width="49%">
</p>
<p>
  <img src="docs/dashboard.png" alt="Student dashboard" width="49%">
  <img src="docs/instructor-lessons.png" alt="Instructor lessons page" width="49%">
</p>

## Features

**For students**
- Browse a public course catalog and open a course page with its list of lessons
- Enroll in a course; only enrolled students can open the lessons ("Enroll to unlock" for everyone else)
- Read lessons, mark them as complete and see progress bars on the course page, the lesson page and the dashboard

**For instructors**
- Create courses (with a live URL preview and validation), publish or unpublish them
- Edit a course (the public URL never changes) and delete it, with a two-step confirmation
- Add lessons to their own courses, edit them and delete them; the other lessons keep their numbers, so student bookmarks keep working
- Write lessons in Markdown: headings, lists, tables, links and code blocks
- A course can only be changed by its owner

**For admins**
- Platform overview (users, courses, enrollments) and a user table where roles can be changed

**Accounts and security**
- Register, log in and log out with bcrypt-hashed passwords
- Signed session cookie (JWT created with `jose`), `httpOnly`, and `secure` in production
- Three roles: `STUDENT`, `INSTRUCTOR`, `ADMIN`
- Access control is enforced twice: `proxy.ts` redirects pages by role, and every protected API route checks the role again on the server (401 when not logged in, 403 for the wrong role, 404 when a resource belongs to someone else)
- Zod validation on the server, and one generic error for a wrong email or a wrong password so accounts cannot be guessed
- Row Level Security enabled on every table through Prisma migrations
- Failed logins are rate limited per email (5) and per IP (20) in a 15-minute window, stored in Postgres because serverless has no shared memory
- Security headers are set in `next.config.ts` and the `X-Powered-By` header is hidden
- Lesson content is written as Markdown but never as HTML: raw HTML is shown as text, images are not allowed, and links open with `rel="noopener noreferrer"`, so instructor input can never run as a script
- One-click demo login without a password: there is no admin demo, the demo email domain is reserved so nobody can register it, the route refuses to sign in if a demo account's role was changed, and instructors are limited to 20 courses

**Interface**
- Neo-brutalist design built with Tailwind CSS and shadcn/ui, responsive from phone to desktop
- CSS 3D tilt and floating cards, scroll reveal with Motion, and a React Three Fiber scene that only loads on wide screens, when the user has not asked for reduced motion, and when it is about to scroll into view
- Loading skeletons that match the layout of each page
- All animation respects `prefers-reduced-motion`

## Testing

- **Unit tests (Vitest):** validation, progress math, rate limiting and demo accounts. Run with `npm test`.
- **End-to-end tests (Playwright):** an instructor creates and edits a course, adds two lessons, edits one and deletes the other; a new student registers, enrolls, opens the edited lesson and completes it; and the dashboard shows the progress. A second suite checks the API security rules: 401 without a session, 403 for a student editing or deleting, 404 for a course that is not yours, no admin demo login, the reserved demo domain cannot be registered, and 429 after repeated failed logins. Run with `npm run build` and then `npm run test:e2e`.
- Both run in GitHub Actions on every pull request. The E2E job starts a throwaway Postgres container and applies the migrations, so it never touches real data. The tests create their own course and student, and delete the course afterwards, so they do not depend on seed data.

## Tech stack

| Area | Tools |
|---|---|
| Framework | Next.js 16 (App Router), React, TypeScript |
| Database | PostgreSQL on Supabase |
| ORM | Prisma 8 (release candidate) |
| Auth | bcryptjs, jose (JWT), httpOnly cookies |
| Validation | Zod |
| UI | Tailwind CSS 4, shadcn/ui |
| Content | react-markdown and remark-gfm (no raw HTML) |
| Motion and 3D | Motion, three.js with React Three Fiber |
| Testing and CI | Vitest, Playwright, GitHub Actions (lint, unit tests, E2E tests and build on every pull request) |
| Hosting | Vercel (Seoul region, next to the database) |

## Data model

- **User**: name, unique email, password hash, role
- **Course**: title, unique slug, description, price in cents, published flag, belongs to one instructor
- **Enrollment**: links a user to a course; unique on (user, course)
- **Lesson**: title, Markdown content and a position inside a course; unique on (course, position)
- **LessonProgress**: records that a user finished a lesson; unique on (user, lesson)

## API

| Method | Path | Access | Description |
|---|---|---|---|
| POST | `/api/register` | Public | Create a student account |
| POST | `/api/login` | Public | Log in and set the session cookie |
| POST | `/api/demo-login` | Public | Sign in to the shared student or instructor demo account |
| POST | `/api/logout` | Any | Clear the session cookie |
| GET | `/api/me` | Logged in | Return the current user id and role |
| POST | `/api/courses/[slug]/enroll` | Student | Enroll in a published course (409 if already enrolled) |
| POST | `/api/lessons/[id]/complete` | Student | Mark a lesson of an enrolled course as complete |
| GET, POST | `/api/instructor/courses` | Instructor | List or create the instructor's own courses |
| PATCH, DELETE | `/api/instructor/courses/[slug]` | Instructor | Edit, publish or unpublish, or delete an own course |
| GET, POST | `/api/instructor/courses/[slug]/lessons` | Instructor | List or add lessons of an own course |
| PATCH, DELETE | `/api/instructor/courses/[slug]/lessons/[id]` | Instructor | Edit or delete a lesson of an own course |
| GET | `/api/admin/users` | Admin | List users (without password hashes) |
| PATCH | `/api/admin/users/[id]/role` | Admin | Change a user's role (not your own) |

Pages: `/`, `/courses`, `/courses/[slug]`, `/courses/[slug]/lessons/[position]`, `/login`, `/register`, `/dashboard`, `/instructor`, `/instructor/courses/new`, `/instructor/courses/[slug]/edit`, `/instructor/courses/[slug]/lessons`, `/instructor/courses/[slug]/lessons/[id]/edit`, `/admin`.

## Getting started

Requirements: Node.js 22.18 or newer (24 recommended) and a PostgreSQL database such as a free Supabase project. Use a separate database for development.

```bash
git clone https://github.com/webafsanakeya/lms-platform.git
cd lms-platform
npm install
cp .env.example .env
```

Fill in `.env`:

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string for your development database |
| `SESSION_SECRET` | Long random string used to sign sessions |
| `SEED_PASSWORD` | Password (12+ characters) for the demo accounts created by the seed script |
| `SEED_DB_MARKER` | Part of your development database URL (for example the project id); the seed script refuses to run if `DATABASE_URL` does not contain it |

Generate a session secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Prepare the database and run the app:

```bash
npx prisma contract emit
npx prisma db migrate
npx tsx src/prisma/seed.ts   # warning: deletes all existing users, courses and enrollments
npm run dev
```

Open http://localhost:3000. The seed script creates one admin, one instructor and one student account with the password you set in `SEED_PASSWORD`, plus sample courses (see `src/prisma/seed.ts`).

Run the checks that CI runs:

```bash
npm run lint
npm test
npm run build
npm run test:e2e   # needs a production build and `npx playwright install chromium` once
```

The E2E tests create data in the database that `DATABASE_URL` points to, so run them against a development database only.

### Changing the database schema

Migrations are applied to the development database first. For changes that only add things (new tables or columns), apply the migration to the production database **before** merging the code, so the code that is live keeps working while the new code is deployed.

## Project structure

```
src/
  app/
    api/            # auth, demo login, enroll, lessons, instructor and admin routes
    courses/        # catalog, course page and lesson pages
    login/ register/ dashboard/ instructor/ admin/
  components/       # navbar, footer, skeletons, tilt, reveal, 3D scene, markdown, forms, shadcn/ui
  lib/              # token, session, guards, validations, formatting, progress, demo
  prisma/           # contract.prisma, db client, seed and query scripts
  proxy.ts          # role-based page redirects
e2e/                # Playwright tests (learning flow, API security)
migrations/         # Prisma migration history
.github/workflows/  # CI and E2E workflows
```

## Roadmap

- [x] Automated tests and CI with GitHub Actions
- [x] Course catalog, enrollment, lessons and progress tracking
- [x] Instructor course creation and publishing
- [x] One-click demo accounts
- [x] Rate limiting on the login endpoint
- [x] End-to-end tests for the main flows (Playwright)
- [x] Edit and delete for courses and lessons
- [x] Markdown lessons with code blocks
- [ ] Payments with Stripe (test mode)
- [ ] An AI study assistant for lessons
- [ ] Docker setup and cloud deployment

## What I learned

- Designing a relational schema with Prisma 8 contracts, and applying migrations to separate development and production databases in a safe order
- The difference between authentication and authorization, and why both the proxy and the API routes need checks, including answering 404 instead of 403 so another user's data is not revealed
- Building a passwordless demo login without opening a hole: what it must refuse, and why it needs its own tests
- How Next.js Cache Components decide what is prerendered, and how to fix the build errors that come from reading cookies or the database at build time
- Measuring performance on the production site instead of the dev server, putting the functions next to the database, and keeping heavy code like three.js out of the initial load
- Writing end-to-end tests that create their own data, and running them in CI against a throwaway Postgres container
- Rate limiting on serverless, where memory is not shared, by storing the counters in the database
- Using CI to catch mistakes such as a file that was never committed, and not merging until the checks are green
- Treating content written by users as untrusted: rendering Markdown without raw HTML, and checking that a pasted `<script>` is shown as text
- An end-to-end test found a missing page that unit tests and the build had not caught: a lesson Edit link that pointed to a route that was never committed

## Author

Afsana Noor Keya · [Portfolio](https://keya-portfolio-chi.vercel.app) · [LinkedIn](https://www.linkedin.com/in/web-afsana-noor-keya-) · [GitHub](https://github.com/webafsanakeya)

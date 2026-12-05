# Weekline

Weekline is a local ledger for a week number you type (1–42) and a kick count for one sitting. The KICK_SUM job adds the kick counts for that calendar day and repeats the week number. The sum is a count, not a health judgment. Weekline does not say a count is too low or too high, does not give pregnancy advice, and does not diagnose.

The page is blush paper with charcoal type and a single coral rule. A control switches dark and light paper in the browser.

Website: https://imrandev.bd

## Features

- **Week field.** A whole number from 1 to 42 that you type. The field does not compute a week from a calendar.
- **Sitting row.** One kick count, one calendar day, and an optional note. The count is what you entered.
- **KICK_SUM job.** Adds the kick counts for that person on that calendar day and repeats the week number.
- **sumEnabled.** When the flag is off, the job skips. Stored day sums stay as they were last filed.
- **Day sums.** Each filed row shows the count, the week number, and how many sittings were included.
- **Week list.** Days grouped by the week number you typed. Weeks you have not used simply do not appear.
- **Calendar.** A month grid. A cell shows a filed count when the job has written one.
- **CSV.** Sittings and day sums download as comma-separated text. The file repeats that the sum is a count.
- **Notices.** Optional notes when a count is filed. They repeat the number. They do not rank it.
- **Roles.** Admin, staff, and household. Staff cannot edit roles or delete users.
- **Office.** Accounts, audit, jobs, journal, messages, quotes, plans, and a media register.
- **Paper.** Blush in the light theme, charcoal type, one coral rule, and a dark paper toggle.

## Stack

Next.js 15 App Router, TypeScript, Tailwind, ESLint, Prisma with SQLite at `prisma/dev.db`, bcryptjs password hashes, and jose HS256 sessions in an httpOnly cookie. Middleware guards the desk, the office, and the CSV routes. Roles are ADMIN, STAFF, and USER. Staff server actions refuse role edits and user deletion.

There is no Redis, email sender, checkout, upload, or live model. The job queue is a database table. Run it with `npm run jobs` or the office button.

## Setup

```bash
cd apps/pregnancy-log-agent
copy .env.example .env
npx prisma migrate dev
npm run db:seed
npm run jobs
npm run build
npm run dev
```

`sumEnabled` defaults to on. Turn it off in Office → Settings and the next KICK_SUM job skips without changing a filed sum.

## Seed

`user@weekline.test` is on week 28. One calendar day has three sittings: 8, 5, and 3 kicks. The filed sum is 16, and the row repeats week 28. The next day has one sitting of 4, filed as 4 at the same week number.

## Logins

- admin@weekline.test / Admin12345!
- staff@weekline.test / Staff12345!
- user@weekline.test / User12345!

## Contact
Imran Ahmed
Email: me@imrandev.bd
GitHub: https://github.com/imranbru99

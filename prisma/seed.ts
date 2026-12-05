import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";
import { enqueueKickSum, processDueJobs } from "../src/lib/jobs";

const prisma = new PrismaClient();

function day(iso: string) {
  const [year, month, date] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, date));
}

const posts = [
  {
    slug: "one-sitting-one-count",
    title: "One sitting is one count",
    excerpt: "A sitting in Weekline is the kick count you type for one stretch of counting, on one calendar day, with the week number you were given.",
    publishedAt: new Date("2026-01-12T10:00:00.000Z"),
    content: `Weekline does not invent a sitting. You open the desk, choose a week number from 1 to 42, type a whole kick count, and name the calendar day. That row is the sitting. If you count again later the same day, you add another row. The first row stays as you wrote it.

The week number is copied, not calculated. If someone handed you week 28, you select 28. The software does not look at the date and decide you meant a different week. When several sittings share a day, saving a week number writes that same number onto the other sittings for the day, so the filed row has one week number to repeat.

A note on the row is optional. It is your label for the sitting, such as morning or evening. Weekline does not read the note or turn it into advice.

The sum is a count, not a health judgment. Weekline does not say a count is too low or too high, does not give pregnancy advice, and does not diagnose.`,
  },
  {
    slug: "the-day-sum-repeats-the-week",
    title: "The day sum repeats the week number",
    excerpt: "KICK_SUM adds the kick counts for one calendar day and writes the week number back onto the filed row.",
    publishedAt: new Date("2026-01-26T10:00:00.000Z"),
    content: `Saving a sitting does not itself write the day sum. It queues a KICK_SUM job for that person and that calendar day. When the queue runs, the job loads every sitting on that day, adds the kick counts, and stores one row.

The sample ledger shows the arithmetic plainly. On one day the sittings are 8, 5, and 3. The filed sum is 16, and the week number repeated is 28. The next day has a single sitting of 4, so that day files 4 and again repeats week 28. The two days stay separate. Weekline does not add 16 and 4 into a score.

If you change a sitting after a sum was filed, the old filed count remains until the job runs again. The day page says so. It tells you the sittings now add to a different figure and that the filed count is still the last one written.

The sum is a count, not a health judgment. Repeating week 28 means the number you typed is stored again. It does not mean Weekline checked the week.`,
  },
  {
    slug: "when-sum-enabled-is-off",
    title: "When sumEnabled is off, the job skips",
    excerpt: "The flag is an office switch. Off means KICK_SUM finishes without writing or changing a day sum.",
    publishedAt: new Date("2026-02-02T10:00:00.000Z"),
    content: `sumEnabled lives with the other install settings. An admin can clear it. Staff with settings permission can change it too. A household account can see whether filing is on, and cannot flip the flag.

When the flag is on, a due KICK_SUM job files the sum and repeats the week number. When the flag is off, the same job still leaves the queue, and the result says it skipped. The stored day sum is left as it was. Sittings you saved in the meantime stay in the ledger. They are not deleted, and they are not judged.

Turn the flag on again and run the queue if you want a new filing. The job reads the sittings that exist at that moment. It does not reconstruct a story about the gap.

The sum is a count, not a health judgment. Skipping a job is a software state, not a comment on the numbers waiting in the sittings.`,
  },
  {
    slug: "reading-the-week-list",
    title: "How to read the week list",
    excerpt: "The week list groups calendar days under the week number you typed. It does not add those days together.",
    publishedAt: new Date("2026-02-09T10:00:00.000Z"),
    content: `Open Week list after a few sittings exist. Each heading is a week number that appears on at least one sitting. Under it you see the calendar days, the individual kick counts, and the filed count if KICK_SUM has run.

Weeks you have never typed are absent. That absence means there is no row. It does not mean a week was missed, and the screen will not tell you to fill it. The calendar is the same idea in a month grid. A cell marked Count is a filed sum. A cell marked logged, not filed, means the sittings are saved and the job has not written them yet.

Office staff who can read every ledger see the person’s name on each day. A household account sees its own days only.

The sum is a count, not a health judgment. The week list is a filing cabinet arranged by the number you entered.`,
  },
  {
    slug: "a-csv-you-can-hand-over",
    title: "A CSV you can hand to someone else",
    excerpt: "Export writes sittings and day sums as comma-separated text, including a column that says the sum is a count.",
    publishedAt: new Date("2026-02-18T10:00:00.000Z"),
    content: `The export page offers two downloads. The sittings file has the calendar day, the week number, the kick count, the note, and the account email. The day-sum file has the calendar day, the repeated week number, the filed count, and how many sittings were included.

Both files carry a statement column: the sum is a count, not a health judgment. That sentence travels with the numbers so a spreadsheet does not look like a verdict.

Household accounts download their own rows. Roles with export permission can download every ledger on the install. There is no email step and no checkout. You save the file and decide who sees it.

Weekline does not say a count is too low or too high, does not give pregnancy advice, and does not diagnose. The CSV is the same ledger in another shape.`,
  },
];

async function main() {
  await prisma.rolePermission.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.job.deleteMany();
  await prisma.sitting.deleteMany();
  await prisma.daySum.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.user.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();

  const permissionRows = await Promise.all(
    PERMISSIONS.map((permission) =>
      prisma.permission.create({
        data: { key: permission.key, name: permission.name, description: permission.description },
      }),
    ),
  );
  const byKey = new Map(permissionRows.map((row) => [row.key, row.id]));

  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      description: "Runs the install, including roles and account deletion. Sees every ledger and the KICK_SUM queue.",
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      name: "STAFF",
      description: "Works the desk and the office. Cannot edit roles or delete users. Those server actions refuse a staff session.",
    },
  });
  const userRole = await prisma.role.create({
    data: {
      name: "USER",
      description: "Keeps a personal ledger: sittings, filed day sums, the week list, and a CSV of their own rows.",
    },
  });

  async function grant(roleId: string, keys: string[]) {
    await prisma.rolePermission.createMany({
      data: keys.map((key) => ({ roleId, permissionId: byKey.get(key)! })),
    });
  }

  await grant(adminRole.id, PERMISSIONS.map((permission) => permission.key));
  await grant(
    staffRole.id,
    PERMISSIONS.map((permission) => permission.key).filter((key) => !STAFF_EXCLUDED.includes(key)),
  );
  await grant(userRole.id, [...USER_PERMISSIONS]);

  const password = {
    admin: await bcrypt.hash("Admin12345!", 10),
    staff: await bcrypt.hash("Staff12345!", 10),
    user: await bcrypt.hash("User12345!", 10),
  };

  await prisma.user.create({
    data: {
      name: "Mira Lang",
      email: "admin@weekline.test",
      passwordHash: password.admin,
      phone: "555-0101",
      address: "1 Office Lane",
      roleId: adminRole.id,
      notifyOnSum: false,
    },
  });
  await prisma.user.create({
    data: {
      name: "Owen Hale",
      email: "staff@weekline.test",
      passwordHash: password.staff,
      phone: "555-0108",
      address: "4 Desk Row",
      roleId: staffRole.id,
      notifyOnSum: false,
    },
  });
  const nia = await prisma.user.create({
    data: {
      name: "Nia Cole",
      email: "user@weekline.test",
      passwordHash: password.user,
      phone: "555-0148",
      address: "14 Paper Street, Apt 2",
      roleId: userRole.id,
      notifyOnSum: true,
    },
  });

  await prisma.setting.createMany({
    data: [
      { key: "companyName", value: "Weekline" },
      { key: "supportEmail", value: "hello@weekline.test" },
      { key: "ledgerName", value: "Kick ledger" },
      { key: "sumEnabled", value: "true" },
    ],
  });

  const firstDay = "2026-02-16";
  const secondDay = "2026-02-17";
  await prisma.sitting.createMany({
    data: [
      {
        userId: nia.id,
        weekNumber: 28,
        kickCount: 8,
        satOn: day(firstDay),
        note: "Morning sitting",
        createdAt: new Date("2026-02-16T08:00:00.000Z"),
      },
      {
        userId: nia.id,
        weekNumber: 28,
        kickCount: 5,
        satOn: day(firstDay),
        note: "Midday sitting",
        createdAt: new Date("2026-02-16T12:30:00.000Z"),
      },
      {
        userId: nia.id,
        weekNumber: 28,
        kickCount: 3,
        satOn: day(firstDay),
        note: "Evening sitting",
        createdAt: new Date("2026-02-16T18:10:00.000Z"),
      },
      {
        userId: nia.id,
        weekNumber: 28,
        kickCount: 4,
        satOn: day(secondDay),
        note: "Following morning",
        createdAt: new Date("2026-02-17T09:05:00.000Z"),
      },
    ],
  });

  await enqueueKickSum(nia.id, { userId: nia.id, day: firstDay });
  await enqueueKickSum(nia.id, { userId: nia.id, day: secondDay });
  const summary = await processDueJobs();

  const filed = await prisma.daySum.findFirst({
    where: { userId: nia.id, weekNumber: 28, kickSum: 16, satOn: day(firstDay) },
  });
  const second = await prisma.daySum.findFirst({
    where: { userId: nia.id, weekNumber: 28, kickSum: 4, satOn: day(secondDay) },
  });
  if (!filed || !second) {
    throw new Error("Seed failed to file kick sum 16 at week 28.");
  }

  await prisma.blogPost.createMany({
    data: posts.map((post) => ({ ...post, published: true, authorName: "Weekline desk" })),
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Nia Cole",
        role: "Household ledger",
        quote: "I type the week number I was given and the kick count from one sitting. Weekline adds the day and repeats the week. It never tells me what the number means.",
        sortOrder: 1,
      },
      {
        name: "Owen Hale",
        role: "Desk staff",
        quote: "I can open the ledgers and run the queue. I still cannot delete an account or change a role. The server refuses those actions.",
        sortOrder: 2,
      },
      {
        name: "Mira Lang",
        role: "Install admin",
        quote: "When I turn filing off, the job skips and the stored counts stay as they were. Turning it on writes the sum again from the sittings.",
        sortOrder: 3,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Household",
        price: "$0",
        period: "this install",
        description: "A personal ledger for week numbers and kick counts. No checkout on this copy.",
        features: "Sittings and filed day sums\nWeek list and calendar\nCSV of your own rows",
        highlighted: false,
        sortOrder: 1,
      },
      {
        name: "Desk",
        price: "$18",
        period: "month, list price",
        description: "Staff can read ledgers and run KICK_SUM. This install does not take payment.",
        features: "Every ledger\nJob queue\nAudit trail\nNo role edits and no user deletion",
        highlighted: true,
        sortOrder: 2,
      },
      {
        name: "Office",
        price: "$42",
        period: "month, list price",
        description: "Admin tools for accounts, roles, the journal, and the sumEnabled flag. No checkout.",
        features: "Roles and account deletion\nJournal, quotes, and plans\nsumEnabled switch\nMedia path register",
        highlighted: false,
        sortOrder: 3,
      },
    ],
  });

  await prisma.mediaAsset.createMany({
    data: [
      {
        name: "Coral rule",
        path: "/media/coral-rule.svg",
        mime: "image/svg+xml",
        note: "The single coral rule on blush paper.",
      },
      {
        name: "Blush paper",
        path: "/media/blush-paper.svg",
        mime: "image/svg+xml",
        note: "Wordmark sheet. Charcoal type, one coral rule.",
      },
    ],
  });

  await prisma.contactMessage.create({
    data: {
      name: "Priya Sen",
      email: "priya@example.com",
      subject: "What the day sum stores",
      message: "Does the filed number tell me whether a count is fine, or is it only the sum of the sittings I typed?",
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: nia.id,
      action: "seed.ready",
      entity: "DaySum",
      entityId: filed.id,
      detail: `Seeded week ${filed.weekNumber} with filed count ${filed.kickSum}. Second day filed ${second.kickSum}. Jobs processed ${summary.processed}.`,
    },
  });

  console.log(
    `Seeded week ${filed.weekNumber} sum ${filed.kickSum}. Second day sum ${second.kickSum}. Jobs processed ${summary.processed}.`,
  );
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

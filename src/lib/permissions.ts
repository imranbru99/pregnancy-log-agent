export const PERMISSIONS = [
  {
    key: "log.read.own",
    name: "Read own ledger",
    description: "View the signed-in person's sittings, day sums, and week list.",
  },
  {
    key: "log.write.own",
    name: "Edit own ledger",
    description: "Add, update, and remove the signed-in person's sittings.",
  },
  {
    key: "log.read.all",
    name: "Read every ledger",
    description: "View sittings and filed day sums for every person on this install.",
  },
  {
    key: "log.write.all",
    name: "Edit every ledger",
    description: "Add, update, and remove sittings for any person on this install.",
  },
  {
    key: "users.read",
    name: "Read accounts",
    description: "View the account directory.",
  },
  {
    key: "users.write",
    name: "Edit accounts",
    description: "Create accounts and update names and contact details. Role changes stay with admins.",
  },
  {
    key: "users.delete",
    name: "Delete accounts",
    description: "Remove an account and its ledger. Admins only. Staff actions refuse.",
  },
  {
    key: "roles.write",
    name: "Edit roles",
    description: "Change which permissions a role holds. Admins only. Staff actions refuse.",
  },
  {
    key: "jobs.read",
    name: "Read jobs",
    description: "View the KICK_SUM queue.",
  },
  {
    key: "jobs.process",
    name: "Process jobs",
    description: "Run due KICK_SUM jobs and enqueue a day sum.",
  },
  {
    key: "settings.write",
    name: "Edit settings",
    description: "Change install settings, including the sumEnabled flag.",
  },
  {
    key: "blog.write",
    name: "Edit the journal",
    description: "Publish and edit journal posts.",
  },
  {
    key: "content.write",
    name: "Edit site content",
    description: "Edit pricing tiers, quotes, and the media register.",
  },
  {
    key: "notifications.read",
    name: "Read all notices",
    description: "View in-app notices across accounts.",
  },
  {
    key: "audit.read",
    name: "Read the audit log",
    description: "View the audit trail.",
  },
  {
    key: "export.log",
    name: "Export every ledger",
    description: "Download a CSV of every person's sittings and day sums.",
  },
  {
    key: "messages.read",
    name: "Read contact messages",
    description: "View messages sent from the public contact form.",
  },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export const USER_PERMISSIONS: PermissionKey[] = ["log.read.own", "log.write.own"];

export function can(user: { role: string; permissions: string[] }, permission: string) {
  return user.role === "ADMIN" || user.permissions.includes(permission);
}

export function isOfficeRole(role: string) {
  return role === "ADMIN" || role === "STAFF";
}

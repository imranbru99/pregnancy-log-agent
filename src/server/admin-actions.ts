"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { parseDay } from "@/lib/format";
import { enqueueKickSum, processDueJobs } from "@/lib/jobs";
import { can } from "@/lib/permissions";
import type { FormState } from "@/lib/types";
import { cleanBody, cleanEmail, cleanText, slugify, validEmail } from "@/lib/validators";
import { requireOffice, requirePermission } from "@/server/session";

function bounce(path: string): never {
  revalidatePath(path);
  revalidatePath("/admin");
  redirect(`${path}?saved=1`);
}

export async function saveUser(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("users.write");
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 80);
  const email = cleanEmail(formData.get("email"));
  const phone = cleanText(formData.get("phone"), 40);
  const address = cleanText(formData.get("address"), 180);
  const roleId = String(formData.get("roleId") || "");
  const active = formData.get("active") === "on";
  const notifyOnSum = formData.get("notifyOnSum") === "on";
  const password = String(formData.get("password") || "");

  if (name.length < 2) return { error: "Enter a name." };
  if (!validEmail(email)) return { error: "Enter a valid email." };

  const role = await prisma.role.findUnique({ where: { id: roleId } });
  if (!role) return { error: "Choose a role." };

  if (actor.role === "STAFF" && role.name !== "USER") {
    return { error: "Staff accounts cannot assign roles." };
  }
  if (actor.role !== "ADMIN" && role.name === "ADMIN") {
    return { error: "Staff accounts cannot assign the admin role." };
  }

  if (id) {
    const existing = await prisma.user.findUnique({ where: { id }, include: { role: true } });
    if (!existing) return { error: "Account not found." };
    if (actor.role === "STAFF" && existing.roleId !== roleId) {
      return { error: "Staff accounts cannot edit roles." };
    }
    if (actor.role !== "ADMIN" && existing.role.name === "ADMIN") {
      return { error: "Staff accounts cannot edit an admin." };
    }
    const clash = await prisma.user.findFirst({ where: { email, NOT: { id } } });
    if (clash) return { error: "That email is already in use." };
    if (existing.role.name === "ADMIN" && role.name !== "ADMIN") {
      const admins = await prisma.user.count({ where: { role: { name: "ADMIN" }, active: true, NOT: { id } } });
      if (admins < 1) return { error: "Keep at least one admin account." };
    }
    if (password && (password.length < 8 || password.length > 72)) {
      return { error: "A replacement password must be 8 to 72 characters." };
    }
    await prisma.user.update({
      where: { id },
      data: {
        name,
        email,
        phone,
        address,
        roleId,
        active,
        notifyOnSum,
        ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
      },
    });
    await writeAudit(actor.id, "user.update", "User", id, `Updated ${email}.`);
    bounce(`/admin/users/${id}`);
  }

  if (password.length < 8 || password.length > 72) return { error: "Set a password of 8 to 72 characters." };
  const clash = await prisma.user.findUnique({ where: { email } });
  if (clash) return { error: "That email is already in use." };
  const created = await prisma.user.create({
    data: {
      name,
      email,
      phone,
      address,
      roleId,
      active,
      notifyOnSum,
      passwordHash: await bcrypt.hash(password, 10),
    },
  });
  await writeAudit(actor.id, "user.create", "User", created.id, `Created ${email}.`);
  bounce(`/admin/users/${created.id}`);
}

export async function deleteUser(formData: FormData) {
  const actor = await requireOffice();
  if (actor.role === "STAFF") redirect("/forbidden");
  if (!can(actor, "users.delete")) redirect("/forbidden");
  const id = String(formData.get("id") || "");
  if (formData.get("confirm") !== "on") redirect(`/admin/users/${id}?error=confirm`);
  if (actor.id === id) redirect(`/admin/users/${id}?error=self`);
  const target = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!target) redirect("/admin/users");
  if (target.role.name === "ADMIN") {
    const admins = await prisma.user.count({ where: { role: { name: "ADMIN" }, active: true } });
    if (admins <= 1) redirect(`/admin/users/${id}?error=last-admin`);
  }
  await prisma.user.delete({ where: { id } });
  await writeAudit(actor.id, "user.delete", "User", id, `Deleted ${target.email}.`);
  revalidatePath("/admin/users");
  redirect("/admin/users?saved=1");
}

export async function saveRole(formData: FormData) {
  const actor = await requireOffice();
  if (actor.role === "STAFF") redirect("/forbidden");
  if (!can(actor, "roles.write")) redirect("/forbidden");
  const id = String(formData.get("id") || "");
  const description = cleanText(formData.get("description"), 400);
  const permissionIds = formData.getAll("permissionId").map((value) => String(value));
  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) redirect("/admin/roles");
  if (description.length < 8) redirect(`/admin/roles/${id}?error=description`);

  const permissions = await prisma.permission.findMany({ where: { id: { in: permissionIds } } });
  await prisma.rolePermission.deleteMany({ where: { roleId: id } });
  if (permissions.length) {
    await prisma.rolePermission.createMany({
      data: permissions.map((permission) => ({ roleId: id, permissionId: permission.id })),
    });
  }
  await prisma.role.update({ where: { id }, data: { description } });
  await writeAudit(actor.id, "role.update", "Role", id, `Updated ${role.name} permissions (${permissions.length}).`);
  revalidatePath(`/admin/roles/${id}`);
  revalidatePath("/admin/roles");
  redirect(`/admin/roles/${id}?saved=1`);
}

export async function saveSettings(formData: FormData) {
  const actor = await requirePermission("settings.write");
  const companyName = cleanText(formData.get("companyName"), 80) || "Weekline";
  const supportEmail = cleanEmail(formData.get("supportEmail")) || "hello@weekline.test";
  const ledgerName = cleanText(formData.get("ledgerName"), 80) || "Kick ledger";
  if (!validEmail(supportEmail)) redirect("/admin/settings?error=email");

  const entries: Array<[string, string]> = [
    ["companyName", companyName],
    ["supportEmail", supportEmail],
    ["ledgerName", ledgerName],
    ["sumEnabled", formData.get("sumEnabled") === "on" ? "true" : "false"],
  ];
  for (const [key, value] of entries) {
    await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }
  await writeAudit(actor.id, "settings.update", "Setting", null, `sumEnabled=${entries[3][1]}; ledger ${ledgerName}.`);
  revalidatePath("/");
  revalidatePath("/admin/settings");
  revalidatePath("/dashboard");
  revalidatePath("/days");
  redirect("/admin/settings?saved=1");
}

export async function enqueueSum(formData: FormData) {
  const actor = await requirePermission("jobs.process");
  const userId = String(formData.get("userId") || "");
  const day = String(formData.get("day") || "");
  const person = await prisma.user.findUnique({ where: { id: userId } });
  if (!person || !parseDay(day)) redirect("/admin/jobs?error=person");
  const job = await enqueueKickSum(actor.id, { userId, day });
  await writeAudit(actor.id, "job.enqueue", "Job", job?.id ?? null, `KICK_SUM for ${person.email} on ${day}.`);
  revalidatePath("/admin/jobs");
  redirect(job ? `/admin/jobs/${job.id}?saved=1` : "/admin/jobs?saved=queued");
}

export async function processJobs() {
  const actor = await requirePermission("jobs.process");
  const summary = await processDueJobs();
  await writeAudit(
    actor.id,
    "job.process",
    "Job",
    null,
    `Processed ${summary.processed}, completed ${summary.completed}, failed ${summary.failed}.`,
  );
  revalidatePath("/admin/jobs");
  revalidatePath("/sittings");
  revalidatePath("/days");
  revalidatePath("/weeks");
  revalidatePath("/calendar");
  revalidatePath("/dashboard");
  revalidatePath("/notifications");
  redirect(`/admin/jobs?saved=1&processed=${summary.processed}&completed=${summary.completed}&failed=${summary.failed}`);
}

export async function savePost(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("blog.write");
  const id = String(formData.get("id") || "");
  const title = cleanText(formData.get("title"), 140);
  const excerpt = cleanText(formData.get("excerpt"), 280);
  const content = cleanBody(formData.get("content"), 20000);
  const authorName = cleanText(formData.get("authorName"), 80) || actor.name;
  const published = formData.get("published") === "on";
  let slug = slugify(String(formData.get("slug") || title));
  if (title.length < 4) return { error: "Give the note a title." };
  if (excerpt.length < 12) return { error: "Write a short excerpt." };
  if (content.length < 40) return { error: "Write the note itself." };

  if (id) {
    const clash = await prisma.blogPost.findFirst({ where: { slug, NOT: { id } } });
    if (clash) slug = `${slug}-${id.slice(-4)}`;
    await prisma.blogPost.update({
      where: { id },
      data: { title, excerpt, content, authorName, published, slug },
    });
    await writeAudit(actor.id, "blog.update", "BlogPost", id, title);
    revalidatePath("/blog");
    revalidatePath(`/blog/${slug}`);
    bounce(`/admin/blog/${id}`);
  }

  const clash = await prisma.blogPost.findUnique({ where: { slug } });
  if (clash) slug = `${slug}-${Date.now().toString().slice(-4)}`;
  const created = await prisma.blogPost.create({
    data: { title, excerpt, content, authorName, published, slug },
  });
  await writeAudit(actor.id, "blog.create", "BlogPost", created.id, title);
  revalidatePath("/blog");
  bounce(`/admin/blog/${created.id}`);
}

export async function deletePost(formData: FormData) {
  const actor = await requirePermission("blog.write");
  const id = String(formData.get("id") || "");
  if (formData.get("confirm") !== "on") redirect(`/admin/blog/${id}?error=confirm`);
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) redirect("/admin/blog");
  await prisma.blogPost.delete({ where: { id } });
  await writeAudit(actor.id, "blog.delete", "BlogPost", id, post.title);
  revalidatePath("/admin/blog");
  revalidatePath("/blog");
  redirect("/admin/blog?saved=1");
}

export async function saveTestimonial(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 80);
  const role = cleanText(formData.get("role"), 80);
  const quote = cleanText(formData.get("quote"), 500);
  const sortOrder = Number(formData.get("sortOrder") || 0);
  const published = formData.get("published") === "on";
  if (name.length < 2 || role.length < 2 || quote.length < 12) redirect("/admin/testimonials?error=fields");
  const data = {
    name,
    role,
    quote,
    published,
    sortOrder: Number.isFinite(sortOrder) ? Math.round(sortOrder) : 0,
  };
  if (id) {
    await prisma.testimonial.update({ where: { id }, data });
    await writeAudit(actor.id, "testimonial.update", "Testimonial", id, name);
  } else {
    const created = await prisma.testimonial.create({ data });
    await writeAudit(actor.id, "testimonial.create", "Testimonial", created.id, name);
  }
  revalidatePath("/admin/testimonials");
  revalidatePath("/");
  redirect("/admin/testimonials?saved=1");
}

export async function deleteTestimonial(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  if (formData.get("confirm") !== "on") redirect("/admin/testimonials?error=confirm");
  await prisma.testimonial.delete({ where: { id } });
  await writeAudit(actor.id, "testimonial.delete", "Testimonial", id, "Removed a quote.");
  revalidatePath("/admin/testimonials");
  revalidatePath("/");
  redirect("/admin/testimonials?saved=1");
}

export async function savePlan(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 80);
  const price = cleanText(formData.get("price"), 40);
  const period = cleanText(formData.get("period"), 40);
  const description = cleanText(formData.get("description"), 280);
  const features = cleanBody(formData.get("features"), 1000);
  const sortOrder = Number(formData.get("sortOrder") || 0);
  const highlighted = formData.get("highlighted") === "on";
  if (name.length < 2 || price.length < 1 || description.length < 8) redirect("/admin/pricing?error=fields");
  const data = {
    name,
    price,
    period: period || "month",
    description,
    features,
    highlighted,
    sortOrder: Number.isFinite(sortOrder) ? Math.round(sortOrder) : 0,
  };
  if (id) {
    await prisma.pricingPlan.update({ where: { id }, data });
    await writeAudit(actor.id, "plan.update", "PricingPlan", id, name);
  } else {
    const created = await prisma.pricingPlan.create({ data });
    await writeAudit(actor.id, "plan.create", "PricingPlan", created.id, name);
  }
  revalidatePath("/admin/pricing");
  revalidatePath("/pricing");
  redirect("/admin/pricing?saved=1");
}

export async function deletePlan(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  if (formData.get("confirm") !== "on") redirect("/admin/pricing?error=confirm");
  await prisma.pricingPlan.delete({ where: { id } });
  await writeAudit(actor.id, "plan.delete", "PricingPlan", id, "Removed a plan.");
  revalidatePath("/admin/pricing");
  revalidatePath("/pricing");
  redirect("/admin/pricing?saved=1");
}

export async function saveMedia(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 80);
  const path = cleanText(formData.get("path"), 180);
  const mime = cleanText(formData.get("mime"), 80) || "image/svg+xml";
  const note = cleanText(formData.get("note"), 240);
  if (name.length < 2 || !path.startsWith("/")) redirect("/admin/media?error=fields");
  const data = { name, path, mime, note };
  if (id) {
    await prisma.mediaAsset.update({ where: { id }, data });
    await writeAudit(actor.id, "media.update", "MediaAsset", id, name);
  } else {
    const created = await prisma.mediaAsset.create({ data });
    await writeAudit(actor.id, "media.create", "MediaAsset", created.id, name);
  }
  revalidatePath("/admin/media");
  redirect("/admin/media?saved=1");
}

export async function deleteMedia(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  if (formData.get("confirm") !== "on") redirect("/admin/media?error=confirm");
  await prisma.mediaAsset.delete({ where: { id } });
  await writeAudit(actor.id, "media.delete", "MediaAsset", id, "Removed a media row.");
  revalidatePath("/admin/media");
  redirect("/admin/media?saved=1");
}

export async function deleteMessage(formData: FormData) {
  const actor = await requirePermission("messages.read");
  const id = String(formData.get("id") || "");
  if (formData.get("confirm") !== "on") redirect(`/admin/contacts/${id}?error=confirm`);
  const message = await prisma.contactMessage.findUnique({ where: { id } });
  if (!message) redirect("/admin/contacts");
  await prisma.contactMessage.delete({ where: { id } });
  await writeAudit(actor.id, "contact.delete", "ContactMessage", id, message.subject);
  revalidatePath("/admin/contacts");
  redirect("/admin/contacts?saved=1");
}

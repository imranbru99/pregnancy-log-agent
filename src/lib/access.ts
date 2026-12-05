import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import type { SessionUser } from "@/lib/types";
import type { Prisma } from "@prisma/client";

export function seesAllLogs(user: SessionUser) {
  return can(user, "log.read.all");
}

export function canWriteAllLogs(user: SessionUser) {
  return can(user, "log.write.all");
}

export function canWriteLog(user: SessionUser) {
  return can(user, "log.write.own") || can(user, "log.write.all");
}

export function canReadLog(user: SessionUser) {
  return can(user, "log.read.own") || can(user, "log.read.all");
}

export function sittingWhere(user: SessionUser): Prisma.SittingWhereInput {
  return seesAllLogs(user) ? {} : { userId: user.id };
}

export function daySumWhere(user: SessionUser): Prisma.DaySumWhereInput {
  return seesAllLogs(user) ? {} : { userId: user.id };
}

export function canEditSitting(user: SessionUser, ownerId: string) {
  if (canWriteAllLogs(user)) return true;
  return can(user, "log.write.own") && user.id === ownerId;
}

export function canViewSitting(user: SessionUser, ownerId: string) {
  if (seesAllLogs(user)) return true;
  return can(user, "log.read.own") && user.id === ownerId;
}

export async function resolveOwnerId(actor: SessionUser, requested: string) {
  if (!canWriteAllLogs(actor)) return actor.id;
  const id = requested || actor.id;
  const owner = await prisma.user.findFirst({ where: { id, active: true } });
  return owner?.id ?? null;
}

export async function activePeople() {
  return prisma.user.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true },
  });
}

"use client";

import { useActionState } from "react";
import { updateProfile, changePassword } from "@/server/account-actions";
import { savePost, saveUser } from "@/server/admin-actions";
import { login, register } from "@/server/auth-actions";
import { sendMessage } from "@/server/contact-actions";
import { saveSitting } from "@/server/sitting-actions";
import { WEEK_MAX } from "@/lib/constants";
import type { FormState } from "@/lib/types";

const initial: FormState = { error: "" };

function Alert({ error }: { error: string }) {
  if (!error) return null;
  return (
    <p className="note-bad" role="alert">
      {error}
    </p>
  );
}

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <input type="hidden" name="next" value={next} />
      <label>
        Email
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="current-password" required minLength={8} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Checking…" : "Sign in"}
      </button>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(register, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" required minLength={2} maxLength={80} />
      </label>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Opening…" : "Open a ledger"}
      </button>
    </form>
  );
}

export function ContactForm({ name, email }: { name: string; email: string }) {
  const [state, action, pending] = useActionState(sendMessage, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label className="hp">
        Company
        <input name="company" tabIndex={-1} autoComplete="off" />
      </label>
      <label>
        Name
        <input name="name" defaultValue={name} required />
      </label>
      <label>
        Email
        <input name="email" type="email" defaultValue={email} required />
      </label>
      <label>
        Subject
        <input name="subject" required minLength={3} maxLength={140} />
      </label>
      <label>
        Message
        <textarea name="message" required minLength={10} maxLength={4000} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Storing…" : "Store message"}
      </button>
    </form>
  );
}

export function ProfileForm({
  name,
  phone,
  address,
  notifyOnSum,
}: {
  name: string;
  phone: string;
  address: string;
  notifyOnSum: boolean;
}) {
  const [state, action, pending] = useActionState(updateProfile, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" defaultValue={name} required minLength={2} />
      </label>
      <label>
        Phone
        <input name="phone" defaultValue={phone} />
      </label>
      <label>
        Address
        <input name="address" defaultValue={address} />
      </label>
      <label className="check">
        <input name="notifyOnSum" type="checkbox" defaultChecked={notifyOnSum} />
        <span>Tell me when a count is filed. The notice repeats the number. It does not judge it.</span>
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Current password
        <input name="current" type="password" autoComplete="current-password" required />
      </label>
      <label>
        New password
        <input name="next" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Change password"}
      </button>
    </form>
  );
}

export function SittingForm({
  id,
  weekNumber,
  kickCount,
  satOn,
  note,
  userId,
  people,
  canChoosePerson,
  returnTo,
}: {
  id?: string;
  weekNumber?: number;
  kickCount?: number;
  satOn?: string;
  note?: string;
  userId?: string;
  people?: Array<{ id: string; name: string; email: string }>;
  canChoosePerson: boolean;
  returnTo: string;
}) {
  const [state, action, pending] = useActionState(saveSitting, initial);
  const weeks = Array.from({ length: WEEK_MAX }, (_, index) => index + 1);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <input type="hidden" name="returnTo" value={returnTo} />
      {canChoosePerson && people ? (
        <label>
          Person
          <select name="userId" defaultValue={userId || people[0]?.id || ""} required>
            {people.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name} ({person.email})
              </option>
            ))}
          </select>
        </label>
      ) : (
        <input type="hidden" name="userId" value={userId || ""} />
      )}
      <label>
        Week number you were given
        <select name="weekNumber" defaultValue={weekNumber ?? 28} required>
          {weeks.map((week) => (
            <option key={week} value={week}>
              {week}
            </option>
          ))}
        </select>
      </label>
      <p className="muted">Weekline stores this number. It does not calculate a week.</p>
      <label>
        Kick count for this sitting
        <input name="kickCount" type="number" min={0} max={500} step={1} defaultValue={kickCount ?? ""} required />
      </label>
      <p className="muted">A whole number from 0 to 500. The bound is a form limit, not a health range.</p>
      <label>
        Calendar day
        <input name="satOn" type="date" defaultValue={satOn || ""} required />
      </label>
      <p className="muted">
        If this day already has sittings, the week number you save is written onto the other sittings for that day so the
        filed row can repeat one week number.
      </p>
      <label>
        Note
        <textarea name="note" maxLength={400} defaultValue={note || ""} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : id ? "Save sitting" : "Add sitting"}
      </button>
    </form>
  );
}

export function UserForm({
  id,
  name,
  email,
  phone,
  address,
  roleId,
  active,
  notifyOnSum,
  roles,
  canEditRole,
}: {
  id?: string;
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  roleId?: string;
  active?: boolean;
  notifyOnSum?: boolean;
  roles: Array<{ id: string; name: string }>;
  canEditRole: boolean;
}) {
  const [state, action, pending] = useActionState(saveUser, initial);
  const household = roles.find((role) => role.name === "USER");
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <label>
        Name
        <input name="name" defaultValue={name || ""} required minLength={2} />
      </label>
      <label>
        Email
        <input name="email" type="email" defaultValue={email || ""} required />
      </label>
      <label>
        Phone
        <input name="phone" defaultValue={phone || ""} />
      </label>
      <label>
        Address
        <input name="address" defaultValue={address || ""} />
      </label>
      {canEditRole ? (
        <label>
          Role
          <select name="roleId" defaultValue={roleId || household?.id || ""} required>
            {roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <>
          <input type="hidden" name="roleId" value={id ? roleId || "" : household?.id || ""} />
          <p className="muted">Staff cannot edit roles. New accounts stay on the USER role.</p>
        </>
      )}
      <label className="check">
        <input name="active" type="checkbox" defaultChecked={active ?? true} />
        <span>Account can sign in</span>
      </label>
      <label className="check">
        <input name="notifyOnSum" type="checkbox" defaultChecked={notifyOnSum ?? true} />
        <span>File a notice when a day count is written</span>
      </label>
      <label>
        {id ? "Replacement password (optional)" : "Password"}
        <input name="password" type="password" autoComplete="new-password" minLength={id ? undefined : 8} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save account"}
      </button>
    </form>
  );
}

export function PostForm({
  id,
  title,
  slug,
  excerpt,
  content,
  authorName,
  published,
}: {
  id?: string;
  title?: string;
  slug?: string;
  excerpt?: string;
  content?: string;
  authorName?: string;
  published?: boolean;
}) {
  const [state, action, pending] = useActionState(savePost, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <label>
        Title
        <input name="title" defaultValue={title || ""} required />
      </label>
      <label>
        Slug
        <input name="slug" defaultValue={slug || ""} placeholder="leave blank to build one from the title" />
      </label>
      <label>
        Excerpt
        <textarea name="excerpt" defaultValue={excerpt || ""} required />
      </label>
      <label>
        Note
        <textarea name="content" defaultValue={content || ""} required style={{ minHeight: "16rem" }} />
      </label>
      <label>
        Author name
        <input name="authorName" defaultValue={authorName || "Weekline desk"} />
      </label>
      <label className="check">
        <input name="published" type="checkbox" defaultChecked={published ?? false} />
        <span>Published on the public journal</span>
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save note"}
      </button>
    </form>
  );
}

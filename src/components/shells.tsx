import Link from "next/link";
import { CountBanner, Logo } from "@/components/bits";
import { Disclaimer } from "@/components/disclaimer";
import { ThemeToggle } from "@/components/theme-toggle";
import type { SessionUser } from "@/lib/types";
import { logout } from "@/server/auth-actions";

const PUBLIC = [
  ["/about", "About"],
  ["/how-it-works", "How it works"],
  ["/ledger", "Ledger"],
  ["/pricing", "Pricing"],
  ["/blog", "Journal"],
  ["/faq", "FAQ"],
  ["/contact", "Contact"],
] as const;

export function SiteHeader({ user }: { user: SessionUser | null }) {
  return (
    <header className="site-bar">
      <div className="wrap bar-row">
        <Logo />
        <nav className="top-nav" aria-label="Public">
          {PUBLIC.map(([href, label]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="bar-actions">
          <ThemeToggle />
          {user ? (
            <Link className="btn" href="/dashboard">
              Open ledger
            </Link>
          ) : (
            <Link className="btn" href="/login">
              Sign in
            </Link>
          )}
        </div>
      </div>
      <CountBanner />
    </header>
  );
}

export function SiteFooter({ supportEmail }: { supportEmail: string }) {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <Disclaimer />
        <div className="footer-row">
          <p style={{ maxWidth: "36rem", margin: 0 }}>
            Software contact: Imran Ahmed, <a href="mailto:me@imrandev.bd">me@imrandev.bd</a>. Ledger mail: {supportEmail}.
          </p>
          <nav className="footer-links" aria-label="Footer">
            <Link href="/features">Features</Link>
            <Link href="/sitting">A sitting</Link>
            <Link href="/count">A day count</Link>
            <Link href="/disclaimer">Disclaimer</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/accessibility">Access</Link>
            <Link href="/server-error">If a page fails</Link>
            <a href="https://github.com/imranbru99">GitHub</a>
          </nav>
        </div>
      </div>
    </footer>
  );
}

const DESK = [
  ["/dashboard", "Dashboard"],
  ["/sittings", "Sittings"],
  ["/sittings/new", "New sitting"],
  ["/days", "Day sums"],
  ["/weeks", "Week list"],
  ["/calendar", "Calendar"],
  ["/export", "Export"],
  ["/guide", "Guide"],
  ["/notifications", "Notices"],
  ["/profile", "Profile"],
  ["/settings", "Settings"],
] as const;

function current(path: string, href: string) {
  if (href === "/admin" || href === "/dashboard") return path === href;
  if (path === href) return true;
  if (href.endsWith("/new")) return false;
  return path.startsWith(`${href}/`);
}

export function DeskShell({ user, path, children }: { user: SessionUser; path: string; children: React.ReactNode }) {
  return (
    <div className="desk">
      <aside className="spine">
        <Logo />
        <p style={{ margin: "0.8rem 0 0" }}>{user.name}</p>
        <p className="muted" style={{ margin: 0 }}>
          {user.role}
        </p>
        <nav aria-label="Ledger">
          {DESK.map(([href, label]) => (
            <Link key={href} className="nav-link" href={href} aria-current={current(path, href) ? "page" : undefined}>
              {label}
            </Link>
          ))}
          {user.role !== "USER" ? (
            <Link className="nav-link" href="/admin" aria-current={path.startsWith("/admin") ? "page" : undefined}>
              Office
            </Link>
          ) : null}
        </nav>
        <div style={{ marginTop: "1rem", display: "grid", gap: "0.5rem" }}>
          <ThemeToggle />
          <form action={logout}>
            <button className="btn btn-ghost" type="submit">
              Sign out
            </button>
          </form>
        </div>
      </aside>
      <div className="desk-main" id="main">
        <CountBanner />
        {children}
        <Disclaimer />
      </div>
    </div>
  );
}

const OFFICE = [
  ["/admin", "Overview"],
  ["/admin/sittings", "Sittings"],
  ["/admin/days", "Day sums"],
  ["/admin/users", "People"],
  ["/admin/roles", "Roles"],
  ["/admin/permissions", "Permissions"],
  ["/admin/jobs", "Jobs"],
  ["/admin/audit", "Audit"],
  ["/admin/settings", "Settings"],
  ["/admin/blog", "Journal"],
  ["/admin/contacts", "Messages"],
  ["/admin/notifications", "Notices"],
  ["/admin/testimonials", "Quotes"],
  ["/admin/pricing", "Plans"],
  ["/admin/media", "Media"],
] as const;

export function AdminShell({ user, path, children }: { user: SessionUser; path: string; children: React.ReactNode }) {
  return (
    <div className="office">
      <aside className="spine">
        <Logo />
        <p style={{ margin: "0.8rem 0 0" }}>{user.name}</p>
        <p className="muted" style={{ margin: 0 }}>
          {user.role}
        </p>
        <nav aria-label="Office">
          {OFFICE.map(([href, label]) => (
            <Link key={href} className="nav-link" href={href} aria-current={current(path, href) ? "page" : undefined}>
              {label}
            </Link>
          ))}
          <Link className="nav-link" href="/dashboard">
            Your ledger
          </Link>
        </nav>
        <div style={{ marginTop: "1rem", display: "grid", gap: "0.5rem" }}>
          <ThemeToggle />
          <form action={logout}>
            <button className="btn btn-ghost" type="submit">
              Sign out
            </button>
          </form>
        </div>
      </aside>
      <div className="office-main" id="main">
        <CountBanner />
        {children}
        <Disclaimer />
      </div>
    </div>
  );
}

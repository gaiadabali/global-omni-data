export const SITE_URL = "https://god.gaiada.com";
export const SITE_NAME = "GOD (Global Omni Data)";
export const THEME_KEY = "god-theme";

export interface NavItem {
  href: string;
  label: string;
}

/** The main navigation. The logo links home; "Talk to us" renders as the header's one button. */
export const NAV: NavItem[] = [
  { href: "/tools/", label: "Our tools" },
  { href: "/brand-marketing/", label: "Brand marketing" },
  { href: "/how-it-works/", label: "How it works" },
  { href: "/trust-and-privacy/", label: "Trust and privacy" },
  { href: "/contact/", label: "Talk to us" },
];

export const CONTACT_EMAIL = "hello@god.gaiada.com";

/** Strip a trailing slash so "/contact/" and "/contact" compare equal. */
export function normalisePath(path: string): string {
  const p = path.split(/[?#]/)[0] ?? "/";
  return p.length > 1 ? p.replace(/\/+$/, "") : "/";
}

export function isCurrent(navHref: string, pathname: string): boolean {
  return normalisePath(navHref) === normalisePath(pathname);
}

/** True on a page inside a nav item's section, such as /tools/yourtal/ under "Our tools". */
export function inSection(navHref: string, pathname: string): boolean {
  const nav = normalisePath(navHref);
  const p = normalisePath(pathname);
  return nav !== "/" && p !== nav && p.startsWith(`${nav}/`);
}

export function canonicalUrl(pathname: string): string {
  const p = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return new URL(p, SITE_URL).toString();
}

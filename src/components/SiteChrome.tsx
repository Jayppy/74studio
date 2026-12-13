import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { HEADER_NAV, NAV, SOCIALS, STUDIO_EMAIL, type HeaderDropdownItem } from "@/lib/site";
import { DiscordLink } from "@/components/DiscordButton";
import { FestiveBanner } from "@/components/Festive";
import { StudioSoundToggle } from "@/components/StudioSoundToggle";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<"services" | "partners" | null>(null);
  const [mobileGroup, setMobileGroup] = useState<"services" | "partners" | null>("services");
  const navRef = useRef<HTMLElement>(null);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    setOpen(false);
    setOpenDropdown(null);
  }, [pathname]);

  useEffect(() => {
    if (!openDropdown) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenDropdown(null);
    };
    const onPointerDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [openDropdown]);

  const isDropdownActive = (items: readonly HeaderDropdownItem[]) =>
    items.some((item) => pathname === item.to);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-card/[0.98]">
      <FestiveBanner />
      <div className="studio-frame flex h-[72px] items-center justify-between gap-6">
        <Link to="/" aria-label="74 STUDIO home" className="shrink-0">
          <BrandLogo className="h-12 w-auto md:h-14" />
        </Link>
        <nav ref={navRef} className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {HEADER_NAV.map((entry) => {
            if (entry.type === "link") {
              return (
                <Link
                  key={entry.to}
                  to={entry.to}
                  activeOptions={{ exact: entry.to === "/" }}
                  className="relative shrink-0 whitespace-nowrap rounded-sm px-3.5 py-2 font-display text-[13px] font-semibold uppercase tracking-[0.08em] text-foreground/80 transition hover:bg-steel-soft hover:text-foreground after:absolute after:inset-x-3.5 after:-bottom-[15px] after:h-0.5 after:origin-left after:scale-x-0 after:bg-steel after:transition data-[status=active]:text-foreground data-[status=active]:after:scale-x-100"
                >
                  {entry.label}
                </Link>
              );
            }
            const expanded = openDropdown === entry.id;
            const activeChild = isDropdownActive(entry.items);
            return (
              <div
                key={entry.id}
                className="relative"
                onMouseEnter={() => setOpenDropdown(entry.id)}
                onMouseLeave={() => setOpenDropdown((prev) => (prev === entry.id ? null : prev))}
              >
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-haspopup="menu"
                  onClick={() => setOpenDropdown((prev) => (prev === entry.id ? null : entry.id))}
                  className={`relative inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-sm px-3.5 py-2 font-display text-[13px] font-semibold uppercase tracking-[0.08em] transition hover:bg-steel-soft hover:text-foreground ${
                    activeChild || expanded ? "text-foreground" : "text-foreground/80"
                  }`}
                >
                  <span>{entry.label}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${expanded ? "rotate-180 text-steel" : ""}`}
                    aria-hidden="true"
                  />
                  {activeChild && (
                    <span
                      className="absolute inset-x-3.5 -bottom-[15px] h-0.5 bg-steel"
                      aria-hidden="true"
                    />
                  )}
                </button>
                {expanded && (
                  <div
                    role="menu"
                    aria-label={`${entry.label} menu`}
                    className="absolute left-0 top-full z-50 w-72 pt-2"
                  >
                    <div className="rounded-lg border border-border bg-card p-2 shadow-card">
                      {entry.items.map((item) => (
                        <Link
                          key={`${item.to}-${item.label}`}
                          role="menuitem"
                          to={item.to}
                          hash={item.hash}
                          search={item.search}
                          onClick={() => setOpenDropdown(null)}
                          className="block rounded-md px-3.5 py-2.5 transition hover:bg-steel-soft focus:bg-steel-soft focus:outline-none"
                        >
                          <span className="block font-display text-xs font-semibold uppercase tracking-[0.1em] text-foreground">
                            {item.label}
                          </span>
                          <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
                            {item.detail}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>
        <div className="flex shrink-0 items-center gap-3">
          <Link to="/contact" className="btn-chrome hidden whitespace-nowrap sm:inline-flex">
            Start a project
          </Link>
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center rounded-sm border border-border text-foreground lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && (
        <nav
          id="mobile-nav"
          className="max-h-[calc(100vh-72px)] overflow-y-auto border-t border-border bg-background px-5 py-4 lg:hidden"
          aria-label="Mobile"
        >
          {HEADER_NAV.map((entry) => {
            if (entry.type === "link") {
              return (
                <Link
                  key={entry.to}
                  to={entry.to}
                  activeOptions={{ exact: entry.to === "/" }}
                  onClick={() => setOpen(false)}
                  className="block border-l-2 border-transparent py-3 pl-4 font-display text-lg font-semibold uppercase tracking-wider text-foreground/85 data-[status=active]:border-steel data-[status=active]:text-steel"
                >
                  {entry.label}
                </Link>
              );
            }
            const groupExpanded = mobileGroup === entry.id;
            return (
              <div key={entry.id} className="border-y border-border/70 py-1.5">
                <button
                  type="button"
                  aria-expanded={groupExpanded}
                  onClick={() => setMobileGroup((prev) => (prev === entry.id ? null : entry.id))}
                  className="flex w-full items-center justify-between py-2.5 pl-4 pr-2 font-display text-lg font-semibold uppercase tracking-wider text-foreground"
                >
                  <span>{entry.label}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-steel transition-transform ${groupExpanded ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  />
                </button>
                {groupExpanded && (
                  <div className="space-y-1 pb-2 pl-6">
                    {entry.items.map((item) => (
                      <Link
                        key={`${item.to}-${item.label}`}
                        to={item.to}
                        hash={item.hash}
                        search={item.search}
                        onClick={() => setOpen(false)}
                        className="block rounded-sm py-2 pl-3 transition hover:bg-steel-soft"
                      >
                        <span className="block font-display text-sm font-semibold uppercase tracking-wider text-foreground/90">
                          {item.label}
                        </span>
                        <span className="block text-xs text-muted-foreground">{item.detail}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
          <Link
            to="/blog"
            onClick={() => setOpen(false)}
            className="block border-l-2 border-transparent py-3 pl-4 font-display text-lg font-semibold uppercase tracking-wider text-foreground/85 data-[status=active]:border-steel data-[status=active]:text-steel"
          >
            Blog
          </Link>
          <Link to="/contact" onClick={() => setOpen(false)} className="btn-chrome mt-4 w-full">
            Start a project
          </Link>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="cv-auto w-full border-t border-border bg-card">
      <div
        className="h-px w-full bg-gradient-to-r from-transparent via-steel/60 to-transparent"
        aria-hidden="true"
      />
      <div className="studio-frame grid gap-12 py-16 md:grid-cols-4">
        <div className="md:col-span-1">
          <BrandLogo loading="lazy" />
          <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
            Music video production, filming, animation, visualizers and release content for
            independent artists, record labels and creative teams worldwide.
          </p>
        </div>
        <div>
          <p className="eyebrow">Navigate</p>
          <ul className="mt-4 space-y-2.5 text-[15px]">
            {NAV.map((n) => (
              <li key={n.to}>
                <Link to={n.to} className="text-foreground/75 transition hover:text-steel">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow">Services</p>
          <ul className="mt-4 space-y-2.5 text-[15px]">
            <li>
              <Link to="/music-videos" className="text-foreground/75 transition hover:text-steel">
                Music Video Production & Filming
              </Link>
            </li>
            <li>
              <Link to="/music-videos" className="text-foreground/75 transition hover:text-steel">
                2D, 3D & AI Music Videos
              </Link>
            </li>
            <li>
              <Link to="/music-visuals" className="text-foreground/75 transition hover:text-steel">
                Music Visualizers &amp; Lyric Videos
              </Link>
            </li>
            <li>
              <Link to="/video-editing" className="text-foreground/75 transition hover:text-steel">
                Video Editing (Supplied Footage)
              </Link>
            </li>
            <li>
              <Link
                to="/release-artwork"
                className="text-foreground/75 transition hover:text-steel"
              >
                Release Artwork · Human-Designed
              </Link>
            </li>
            <li>
              <Link
                to="/single-release-promo"
                className="text-foreground/75 transition hover:text-steel"
              >
                Complete Single Release Suite
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="eyebrow">Connect</p>
          <ul className="mt-4 space-y-2.5 text-[15px]">
            <li>
              <a
                href={`mailto:${STUDIO_EMAIL}`}
                className="font-semibold text-steel hover:text-foreground"
              >
                {STUDIO_EMAIL}
              </a>
            </li>
            {SOCIALS.map((s) => (
              <li key={s.href}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer me"
                  className="text-foreground/75 transition hover:text-steel"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="eyebrow mt-8">Legal & SLA</p>
          <ul className="mt-3 space-y-2 text-[15px]">
            <li>
              <Link to="/terms" className="text-foreground/75 transition hover:text-steel">
                Studio Terms & SLA
              </Link>
            </li>
            <li>
              <Link to="/privacy" className="text-foreground/75 transition hover:text-steel">
                Privacy Policy
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="studio-frame flex flex-col justify-between gap-4 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>© {new Date().getFullYear()} 74 STUDIO. All rights reserved.</span>
            <Link to="/terms" className="transition hover:text-steel">
              Studio Terms
            </Link>
            <Link to="/privacy" className="transition hover:text-steel">
              Privacy Policy
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <span className="eyebrow">Music deserves a visual identity.</span>
            <StudioSoundToggle />
          </div>
        </div>
      </div>
    </footer>
  );
}

export function PageHero({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative w-full overflow-x-clip">
      <div className="studio-frame relative pb-16 pt-20 md:pt-28">
        <div
          className="pointer-events-none absolute -top-10 left-0 -z-10 h-72 w-[36rem] max-w-full bg-[radial-gradient(ellipse_at_top_left,oklch(0.82_0.16_82_/_0.12),transparent_68%)]"
          aria-hidden="true"
        />
        {/* The eyebrow is part of the H1 so the page's main heading names the service in plain words. */}
        <h1>
          <span className="eyebrow block">{eyebrow}</span>
          <span className="mt-5 block text-4xl font-bold uppercase leading-[0.95] sm:text-5xl md:text-7xl">
            <span className="text-chrome">{title}</span>
          </span>
        </h1>
        {children && (
          <div className="mt-8 max-w-2xl text-lg leading-relaxed text-foreground/85">
            {children}
          </div>
        )}
      </div>
    </section>
  );
}

export function ClosingCta({ title, cta }: { title: string; cta: string }) {
  return (
    <section className="cv-auto w-full border-t border-border">
      <div className="studio-frame py-24 text-center md:py-32">
        <h2 className="mx-auto max-w-4xl text-3xl font-bold uppercase leading-tight sm:text-4xl md:text-6xl">
          <span className="text-chrome">{title}</span>
        </h2>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link to="/contact" className="btn-chrome">
            {cta}
          </Link>
          <DiscordLink label="Chat with us on Discord" />
        </div>
      </div>
    </section>
  );
}

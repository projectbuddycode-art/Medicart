"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { IconBag, IconClose, IconMenu, IconSearch, IconUser } from "@/components/icons";
import { Logo } from "@/components/logo";
import { cn } from "@/lib/utils";
import { SearchBox } from "./search-box";

type Cat = { slug: string; name: string };

const NAV = [
  { href: "/products", label: "The Collection" },
  { href: "/prescription", label: "Prescriptions" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "The Pharmacy" },
  { href: "/contact", label: "Visit" },
];

export function HeaderClient({
  categories,
  notice,
  tools,
}: {
  categories: Cat[];
  /** Regulatory / trading notice. Always rendered; never hidden by design. */
  notice: string;
  tools: ReactNode;
}) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeMenuRef = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchKey, setSearchKey] = useState(0);
  const overlayOpen = menuOpen || searchOpen;

  // Tone and auto-hide are written straight to data attributes: they change
  // on scroll, and re-rendering the whole header for that would be wasteful.
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    let lastY = window.scrollY;
    let queued = 0;

    const update = () => {
      queued = 0;
      const y = window.scrollY;

      // Ivory lettering while the film is behind the bar, ink afterwards.
      let overFilm = false;
      if (isHome) {
        const next = document.getElementById("philosophy");
        overFilm = next ? next.getBoundingClientRect().top > header.offsetHeight : y < 8;
      }
      header.dataset.tone = overFilm ? "dark" : "light";

      if (y < 96 || header.contains(document.activeElement)) header.dataset.hidden = "false";
      else if (y > lastY + 6) header.dataset.hidden = "true";
      else if (y < lastY - 6) header.dataset.hidden = "false";
      lastY = y;
    };
    const onScroll = () => {
      if (!queued) queued = window.requestAnimationFrame(update);
    };
    const onFocus = () => {
      header.dataset.hidden = "false";
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    header.addEventListener("focusin", onFocus);
    return () => {
      window.cancelAnimationFrame(queued);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      header.removeEventListener("focusin", onFocus);
    };
  }, [isHome]);

  // Escape closes whichever layer is open and returns focus to its trigger.
  // Tab stays inside the open layer; the header behind it is inert.
  useEffect(() => {
    if (!overlayOpen) return;
    const header = headerRef.current;
    if (header) header.inert = true;
    const root = document.querySelector<HTMLElement>(menuOpen ? ".menu-panel" : ".search-sheet");
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setSearchOpen(false);
        window.requestAnimationFrame(() => menuButtonRef.current?.focus());
        return;
      }
      if (event.key !== "Tab" || !root) return;
      const list = [...root.querySelectorAll<HTMLElement>("a[href], button, input, select, textarea, [tabindex]:not([tabindex='-1'])")].filter(
        (node) => !node.hasAttribute("disabled") && node.getClientRects().length,
      );
      if (!list.length) return;
      const first = list[0];
      const last = list[list.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (header) header.inert = false;
    };
  }, [overlayOpen, menuOpen]);

  // The full-screen menu owns the viewport on phones; stop the page behind it.
  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeMenuRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
    };
  }, [menuOpen]);

  const openSearch = () => {
    setMenuOpen(false);
    setSearchKey((key) => key + 1);
    setSearchOpen(true);
  };
  const closeAll = () => {
    setMenuOpen(false);
    setSearchOpen(false);
  };

  return (
    <>
      <header
        ref={headerRef}
        className="site-header"
        data-overlay={isHome}
        data-tone={isHome ? "dark" : "light"}
        data-hidden="false"
      >
        <div className="header-notice">
          <p className="container-wide text-balance py-1.5 text-center text-[0.6875rem] leading-[1.45] tracking-wide sm:text-xs">
            {notice}
          </p>
        </div>
        <div className="header-bar">
          <div className="container-wide flex h-[var(--header-h)] items-center justify-between gap-6">
            <Logo />
            <nav className="hidden items-center gap-9 lg:flex" aria-label="Primary">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="nav-link"
                  aria-current={pathname.startsWith(item.href) ? "page" : undefined}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="flex items-center gap-0.5 sm:gap-1.5">
              <button
                type="button"
                onClick={openSearch}
                className="grid h-11 w-11 place-items-center"
                aria-label="Search the collection"
                aria-haspopup="dialog"
              >
                <IconSearch size={19} />
              </button>
              {tools}
              <button
                ref={menuButtonRef}
                type="button"
                onClick={() => setMenuOpen(true)}
                className="grid h-11 w-11 place-items-center lg:hidden"
                aria-label="Open menu"
                aria-haspopup="dialog"
                aria-expanded={menuOpen}
              >
                <IconMenu size={22} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Full-screen menu */}
      <div
        className="menu-panel lg:hidden"
        data-open={menuOpen}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        inert={!menuOpen}
      >
        <div className="flex h-full flex-col overflow-y-auto">
          <div className="container-wide flex h-[var(--header-h)] flex-none items-center justify-between">
            <Logo onClick={closeAll} />
            <button
              ref={closeMenuRef}
              type="button"
              onClick={() => setMenuOpen(false)}
              className="grid h-11 w-11 place-items-center"
              aria-label="Close menu"
            >
              <IconClose size={22} />
            </button>
          </div>
          <nav className="container-wide flex-1 pb-6 pt-8" aria-label="Menu">
            <ul>
              {NAV.map((item, index) => (
                <li
                  key={item.href}
                  className="menu-item border-b border-ivory/12"
                  style={{ "--i": index } as React.CSSProperties}
                >
                  <Link
                    href={item.href}
                    onClick={closeAll}
                    className="flex items-baseline justify-between py-4 font-serif text-[2.1rem] leading-none"
                  >
                    {item.label}
                    <span className="eyebrow text-brass">{String(index + 1).padStart(2, "0")}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div
              className="menu-item mt-9 grid grid-cols-2 gap-x-6 gap-y-3 text-sm text-ivory/75"
              style={{ "--i": NAV.length + 1 } as React.CSSProperties}
            >
              <p className="eyebrow col-span-2 mb-1 text-brass">Browse by range</p>
              {categories.map((category) => (
                <Link key={category.slug} href={`/products?category=${category.slug}`} onClick={closeAll}>
                  {category.name}
                </Link>
              ))}
            </div>
          </nav>
          <div
            className="menu-item container-wide flex flex-none flex-wrap items-center gap-x-7 gap-y-3 border-t border-ivory/12 py-6 text-sm"
            style={{ "--i": NAV.length + 2 } as React.CSSProperties}
          >
            <button type="button" onClick={openSearch} className="flex items-center gap-2">
              <IconSearch size={17} /> Search
            </button>
            <Link href="/enquiry" onClick={closeAll}>
              Enquiry basket
            </Link>
            <Link href="/login" onClick={closeAll}>
              Account
            </Link>
          </div>
        </div>
      </div>

      {/* Search sheet */}
      <div
        className="search-sheet"
        data-open={searchOpen}
        role="dialog"
        aria-modal="true"
        aria-label="Search the collection"
        inert={!searchOpen}
      >
        <div className="search-scrim" onClick={() => setSearchOpen(false)} />
        <div className="search-body on-light">
          <div className="container-wide pb-10 pt-6 sm:pb-14 sm:pt-8">
            <div className="flex items-center justify-between">
              <p className="eyebrow text-brass-ink">Search the collection</p>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="grid h-11 w-11 place-items-center text-ink"
                aria-label="Close search"
              >
                <IconClose size={22} />
              </button>
            </div>
            <div className="mt-4 max-w-4xl sm:mt-8">
              <SearchBox
                key={searchKey}
                variant="sheet"
                autoFocus={searchOpen}
                onNavigate={() => setSearchOpen(false)}
                placeholder="What are you looking for?"
              />
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[0.8125rem] text-mute sm:mt-10">
              <span className="eyebrow mr-2 text-brass-ink">Ranges</span>
              {categories.map((category) => (
                <Link
                  key={category.slug}
                  href={`/products?category=${category.slug}`}
                  onClick={() => setSearchOpen(false)}
                  className="transition-colors hover:text-emerald"
                >
                  {category.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export function HeaderTools({
  name,
  role,
  count,
}: {
  name?: string;
  role?: string;
  count: number;
}) {
  const staff = Boolean(name) && role !== "CUSTOMER";
  return (
    <>
      {staff ? (
        <Link href="/admin" className="nav-link mx-2 hidden lg:block">
          Admin
        </Link>
      ) : null}
      <Link
        href={name ? "/account" : "/login"}
        className="hidden h-11 w-11 place-items-center sm:grid"
        aria-label={name ? `Account: ${name}` : "Sign in"}
      >
        <IconUser size={19} />
      </Link>
      <Link
        href="/enquiry"
        className="relative grid h-11 w-11 place-items-center"
        aria-label={`Enquiry basket, ${count} ${count === 1 ? "item" : "items"}`}
      >
        <IconBag size={19} />
        <span
          aria-hidden="true"
          className={cn(
            "absolute right-1 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-brass px-1 text-[0.625rem] font-bold leading-none text-deep",
            count === 0 && "hidden",
          )}
        >
          {count}
        </span>
      </Link>
    </>
  );
}


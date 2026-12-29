"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { IconArrow, IconSearch } from "@/components/icons";
import { cn } from "@/lib/utils";

type Suggestion = {
  slug: string;
  name: string;
  category: string;
  packSize: string;
  image: string;
  restricted: boolean;
};

type Results = {
  query: string;
  total: number;
  categories: { slug: string; name: string }[];
  products: Suggestion[];
};

type Option =
  | { kind: "product"; href: string; item: Suggestion }
  | { kind: "category"; href: string; name: string }
  | { kind: "all"; href: string };

/**
 * Search field with live, ranked suggestions.
 *
 * Built as an ARIA combobox: arrow keys move through the suggestions, Enter
 * opens the highlighted one (or the full results when nothing is highlighted),
 * Escape clears. Requests are debounced and superseded ones are aborted, so a
 * fast typist never sees stale results.
 */
export function SearchBox({
  variant = "inline",
  autoFocus = false,
  onNavigate,
  placeholder = "Search by product, brand, need or SKU",
}: {
  /** "sheet" is the large field in the header search; "inline" sits in a page. */
  variant?: "inline" | "sheet";
  autoFocus?: boolean;
  onNavigate?: () => void;
  placeholder?: string;
}) {
  const router = useRouter();
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");
  const [results, setResults] = useState<Results | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState(false);

  const query = value.trim();

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus({ preventScroll: true });
  }, [autoFocus]);

  useEffect(() => {
    if (query.length < 2) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(String(response.status));
        setResults((await response.json()) as Results);
        setFailed(false);
        setActive(-1);
      } catch (error) {
        if ((error as Error).name === "AbortError") return;
        setFailed(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 170);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  // Results are only meaningful for the text they were fetched for.
  const current = query.length >= 2 && results?.query === query ? results : null;
  const allHref = `/products?q=${encodeURIComponent(query)}`;

  const options: Option[] = current
    ? [
        ...current.categories.map(
          (category): Option => ({
            kind: "category",
            href: `/products?category=${category.slug}`,
            name: category.name,
          }),
        ),
        ...current.products.map(
          (item): Option => ({ kind: "product", href: `/products/${item.slug}`, item }),
        ),
        ...(current.total > 0 ? [{ kind: "all", href: allHref } satisfies Option] : []),
      ]
    : [];

  const go = (href: string) => {
    setOpen(false);
    onNavigate?.();
    router.push(href);
  };

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (active >= 0 && options[active]) go(options[active].href);
    else go(query ? allHref : "/products");
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" && options.length) {
      event.preventDefault();
      setOpen(true);
      setActive((index) => (index + 1) % options.length);
    } else if (event.key === "ArrowUp" && options.length) {
      event.preventDefault();
      setActive((index) => (index <= 0 ? options.length - 1 : index - 1));
    } else if (event.key === "Escape" && (value || open)) {
      event.stopPropagation();
      setValue("");
      setOpen(false);
      setActive(-1);
    }
  };

  const showPanel = open && query.length >= 2;
  const sheet = variant === "sheet";

  return (
    <div
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <form onSubmit={onSubmit} role="search" className="relative flex items-center">
        <IconSearch
          size={sheet ? 22 : 20}
          className="pointer-events-none absolute left-0 text-emerald"
        />
        <input
          ref={inputRef}
          type="search"
          name="q"
          value={value}
          onChange={(event) => {
            const next = event.target.value;
            setValue(next);
            setOpen(true);
            if (next.trim().length < 2) {
              setLoading(false);
              setFailed(false);
            }
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          autoComplete="off"
          enterKeyHint="search"
          role="combobox"
          aria-expanded={showPanel}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          aria-label="Search the collection"
          className={cn(
            "w-full border-0 border-b border-ink/30 bg-transparent pl-9 pr-12 text-ink outline-none transition-colors placeholder:text-mute/70 focus:border-emerald focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden",
            sheet
              ? "py-4 font-serif text-[1.65rem] leading-tight sm:py-5 sm:text-[2.4rem]"
              : "py-4 text-base sm:text-lg",
          )}
        />
        <button
          type="submit"
          aria-label="Search"
          className="absolute right-0 grid h-10 w-10 place-items-center text-emerald transition-transform duration-500 hover:translate-x-1"
        >
          <IconArrow size={20} />
        </button>
      </form>

      <div aria-live="polite" className="sr-only">
        {current ? `${current.total} ${current.total === 1 ? "result" : "results"}` : ""}
      </div>

      {showPanel ? (
        <div
          className={cn(
            "z-20 border border-ink/12 bg-white",
            sheet ? "mt-6" : "absolute inset-x-0 top-full mt-2 shadow-[0_2rem_4rem_-2rem_rgba(3,47,41,0.35)]",
          )}
        >
          {failed ? (
            <p className="px-5 py-5 text-sm text-mute">
              Suggestions are unavailable right now. Press Enter to see the full results.
            </p>
          ) : !current ? (
            <div className="space-y-3 px-5 py-5" aria-hidden="true">
              <div className="skeleton h-4 w-2/3" />
              <div className="skeleton h-4 w-1/2" />
              <div className="skeleton h-4 w-3/5" />
            </div>
          ) : current.total === 0 ? (
            <p className="px-5 py-5 text-sm leading-6 text-mute">
              Nothing in the collection matches “{current.query}”. Try a product type or brand, or{" "}
              <Link href="/contact" className="text-emerald underline underline-offset-4" onClick={onNavigate}>
                ask the pharmacy
              </Link>
              .
            </p>
          ) : (
            <ul id={listId} role="listbox" aria-label="Suggestions" className={cn(loading && "opacity-70")}>
              {options.map((option, index) => (
                <li
                  key={option.href}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={active === index}
                  className={cn(
                    "border-b border-ink/8 last:border-b-0",
                    active === index && "bg-ivory",
                  )}
                  onMouseEnter={() => setActive(index)}
                >
                  <Link
                    href={option.href}
                    tabIndex={-1}
                    onClick={() => {
                      setOpen(false);
                      onNavigate?.();
                    }}
                    className="flex items-center gap-4 px-5 py-3"
                  >
                    {option.kind === "product" ? (
                      <>
                        <span className="relative h-12 w-12 flex-none overflow-hidden bg-ivory-2">
                          <Image src={option.item.image} alt="" fill sizes="48px" className="object-cover" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-ink">
                            {option.item.name}
                          </span>
                          <span className="block truncate text-xs text-mute">
                            {option.item.category} · {option.item.packSize}
                          </span>
                        </span>
                        {option.item.restricted ? (
                          <span className="eyebrow flex-none text-rx">Prescription</span>
                        ) : null}
                      </>
                    ) : option.kind === "category" ? (
                      <>
                        <span className="eyebrow w-12 flex-none text-brass-ink">Range</span>
                        <span className="flex-1 text-sm font-medium text-ink">{option.name}</span>
                        <IconArrow size={16} className="text-mute" />
                      </>
                    ) : (
                      <>
                        <span className="flex-1 text-sm font-medium text-emerald">
                          View all {current.total} {current.total === 1 ? "result" : "results"}
                        </span>
                        <IconArrow size={16} className="text-emerald" />
                      </>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}

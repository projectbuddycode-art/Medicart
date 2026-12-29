import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Button({
  href,
  variant = "primary",
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  href?: string;
  variant?: "primary" | "secondary" | "ghost" | "gold" | "danger";
  children: ReactNode;
}) {
  const styles = cn(
    "btn",
    variant === "primary" && "btn-emerald",
    variant === "secondary" && "btn-outline-light",
    variant === "ghost" && "btn-outline",
    variant === "gold" && "btn-brass",
    variant === "danger" && "btn-danger",
    className,
  );
  if (href) {
    return (
      <Link href={href} className={styles}>
        {children}
      </Link>
    );
  }
  return (
    <button className={styles} {...props}>
      {children}
    </button>
  );
}

export function Badge({
  children,
  tone = "emerald",
}: {
  children: ReactNode;
  tone?: "emerald" | "gold" | "ivory" | "rx" | "muted";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-1 text-[0.625rem] font-semibold uppercase leading-none tracking-[0.16em]",
        tone === "emerald" && "bg-emerald text-ivory",
        tone === "gold" && "bg-brass text-deep",
        tone === "ivory" && "bg-ivory-2 text-mute",
        tone === "rx" && "bg-rx text-white",
        tone === "muted" && "bg-ink/8 text-mute",
      )}
    >
      {children}
    </span>
  );
}

function FieldLabel({ label, required }: { label: string; required?: boolean }) {
  return (
    <span className="block text-[0.75rem] font-semibold uppercase tracking-[0.14em] text-mute">
      {label}
      {required ? <span className="text-emerald"> *</span> : null}
    </span>
  );
}

export function Field({
  label,
  name,
  type = "text",
  required,
  error,
  placeholder,
  defaultValue,
  maxLength,
  autoComplete,
  inputMode,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  error?: string;
  placeholder?: string;
  defaultValue?: string;
  maxLength?: number;
  autoComplete?: string;
  inputMode?: "text" | "tel" | "email" | "numeric" | "search";
}) {
  return (
    <label className="block">
      <FieldLabel label={label} required={required} />
      <input
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        defaultValue={defaultValue}
        maxLength={maxLength}
        autoComplete={autoComplete}
        inputMode={inputMode}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : undefined}
        className="field-input mt-1"
      />
      {error ? <p id={`${name}-error`} className="mt-1.5 text-xs text-rx">{error}</p> : null}
    </label>
  );
}

export function TextArea({
  label,
  name,
  required,
  error,
  placeholder,
  rows = 4,
}: {
  label: string;
  name: string;
  required?: boolean;
  error?: string;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <label className="block">
      <FieldLabel label={label} required={required} />
      <textarea
        name={name}
        required={required}
        placeholder={placeholder}
        rows={rows}
        aria-invalid={error ? true : undefined}
        className="field-input mt-1 resize-y"
      />
      {error ? <p className="mt-1.5 text-xs text-rx">{error}</p> : null}
    </label>
  );
}

export function SelectField({
  label,
  name,
  options,
  required,
  defaultValue,
  placeholder,
}: {
  label: string;
  name: string;
  options: { value: string; label: string }[];
  required?: boolean;
  defaultValue?: string;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <FieldLabel label={label} required={required} />
      <select
        name={name}
        required={required}
        defaultValue={defaultValue ?? ""}
        className="field-input mt-1"
      >
        {placeholder ? (
          <option value="" disabled>
            {placeholder}
          </option>
        ) : null}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? <p className="eyebrow mb-3 text-brass-ink">{eyebrow}</p> : null}
        <h2 className="display-sm text-forest">{title}</h2>
        {description ? (
          <p className="mt-2 max-w-xl text-[0.8125rem] leading-6 text-mute">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

/** Editorial page opening used by every storefront page except the home page. */
export function PageHeader({
  eyebrow,
  title,
  lead,
  children,
  compact = false,
}: {
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  children?: ReactNode;
  compact?: boolean;
}) {
  return (
    <header
      className={
        compact
          ? "border-b border-ink/12 pb-5 pt-6 sm:pb-8 sm:pt-10"
          : "border-b border-ink/12 pb-8 pt-10 sm:pb-12 sm:pt-16"
      }
    >
      <p className="eyebrow text-brass-ink" data-reveal="up">
        {eyebrow}
      </p>
      <h1
        className={cn(
          "mt-5 text-balance text-forest",
          compact ? "display-md max-w-[22ch]" : "display-lg max-w-[16ch]",
        )}
        data-reveal="lines"
      >
        <span className="line">
          <span>{title}</span>
        </span>
      </h1>
      {lead ? (
        <p
          className={cn("lead max-w-2xl text-mute", compact ? "mt-4 sm:mt-6" : "mt-6")}
          data-reveal="up"
          style={{ "--i": 2 } as React.CSSProperties}
        >
          {lead}
        </p>
      ) : null}
      {children}
    </header>
  );
}

/**
 * A phone number or email from pharmacy settings. It becomes a link only when
 * it would really work: placeholders and `.demo` addresses stay plain text.
 */
export function ContactValue({ value }: { value: string }) {
  const text = value.trim();
  const email = /^[^\s@]+@[^\s@]+\.([a-z]{2,})$/i.exec(text);
  const digits = text.replace(/[^\d+]/g, "");
  const href =
    email && !["demo", "example", "test", "invalid"].includes(email[1].toLowerCase())
      ? `mailto:${text}`
      : /^[+\d][\d\s()-]+$/.test(text) && digits.replace("+", "").length >= 8
        ? `tel:${digits}`
        : null;
  return href ? (
    <a href={href} className="underline decoration-1 underline-offset-4 hover:text-brass">
      {value}
    </a>
  ) : (
    <>{value}</>
  );
}

export function Notice({
  children,
  tone = "ivory",
}: {
  children: ReactNode;
  tone?: "ivory" | "gold" | "rx";
}) {
  return (
    <div
      role={tone === "rx" ? "alert" : undefined}
      className={cn(
        "border-l-2 py-3 pl-4 pr-4 text-[0.8125rem] leading-6",
        tone === "ivory" && "border-ink/25 bg-ivory-2/70 text-mute",
        tone === "gold" && "border-brass bg-brass/12 text-ink",
        tone === "rx" && "border-rx bg-rx/6 text-rx",
      )}
    >
      {children}
    </div>
  );
}

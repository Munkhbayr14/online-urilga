"use client";

import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react";

/** 16px text on phones so iOS doesn't zoom into the field on focus. No width: see `inputClass`. */
export const inputBase =
  "rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-base text-neutral-900 placeholder:text-neutral-400 transition focus:border-neutral-900 focus:outline-none focus:ring-4 focus:ring-neutral-900/10 sm:text-sm";
export const inputClass = `w-full ${inputBase}`;

export function FieldShell({
  id,
  label,
  optional,
  hint,
  counter,
  children,
  className = "",
}: {
  id: string;
  label: string;
  optional?: boolean;
  hint?: ReactNode;
  counter?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-neutral-800">
          {label}
          {optional && <span className="ml-1.5 text-xs font-normal text-neutral-400">заавал биш</span>}
        </label>
        {counter && <span className="text-[11px] tabular-nums text-neutral-400">{counter}</span>}
      </div>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs leading-relaxed text-neutral-500">
          {hint}
        </p>
      )}
    </div>
  );
}

type TextFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  maxLength: number;
  optional?: boolean;
  hint?: ReactNode;
  multiline?: boolean;
  rows?: number;
  /** Show "12/80" next to the label. */
  showCount?: boolean;
  className?: string;
} & Pick<InputHTMLAttributes<HTMLInputElement>, "placeholder" | "inputMode" | "autoComplete" | "type">;

export function TextField({
  label,
  value,
  onChange,
  maxLength,
  optional,
  hint,
  multiline,
  rows = 3,
  showCount,
  className,
  type = "text",
  ...inputProps
}: TextFieldProps) {
  const id = useId();
  const shared = {
    id,
    value,
    maxLength,
    placeholder: inputProps.placeholder,
    "aria-describedby": hint ? `${id}-hint` : undefined,
  };
  return (
    <FieldShell
      id={id}
      label={label}
      optional={optional}
      hint={hint}
      counter={showCount ? `${value.length}/${maxLength}` : undefined}
      className={className}
    >
      {multiline ? (
        <textarea
          {...shared}
          rows={rows}
          onChange={(event) => onChange(event.target.value)}
          className={`${inputClass} resize-y leading-relaxed`}
        />
      ) : (
        <input
          {...shared}
          type={type}
          inputMode={inputProps.inputMode}
          autoComplete={inputProps.autoComplete ?? "off"}
          onChange={(event) => onChange(event.target.value)}
          className={inputClass}
        />
      )}
    </FieldShell>
  );
}

/**
 * Whole-number field. Keeps its own text so the host can clear it while typing;
 * only valid numbers reach the invitation. (The form remounts on reset.)
 */
export function NumberField({
  label,
  value,
  min,
  max,
  onChange,
  hint,
  className,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  hint?: ReactNode;
  className?: string;
}) {
  const id = useId();
  const [text, setText] = useState(String(value));
  const parsed = Number(text);
  const invalid = text.trim() === "" || !Number.isInteger(parsed) || parsed < min || parsed > max;
  return (
    <FieldShell
      id={id}
      label={label}
      hint={invalid ? <span className="text-red-600">{`${min}–${max} хооронд тоо оруулна уу.`}</span> : hint}
      className={className}
    >
      <input
        id={id}
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        value={text}
        aria-invalid={invalid}
        aria-describedby={`${id}-hint`}
        onChange={(event) => {
          const next = event.target.value.replace(/[^\d]/g, "").slice(0, 4);
          setText(next);
          const n = Number(next);
          if (next && n >= min && n <= max) onChange(n);
        }}
        className={`${inputClass} ${invalid ? "border-red-400 focus:border-red-500 focus:ring-red-500/15" : ""}`}
      />
    </FieldShell>
  );
}

/** Native date/time pickers: the phone's own wheel or calendar. Empty values are ignored. */
export function PickerField({
  label,
  type,
  value,
  onChange,
  hint,
  className,
}: {
  label: string;
  type: "date" | "time";
  value: string;
  onChange: (value: string) => void;
  hint?: ReactNode;
  className?: string;
}) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} hint={hint} className={className}>
      <input
        id={id}
        type={type}
        value={value}
        required
        aria-describedby={hint ? `${id}-hint` : undefined}
        onChange={(event) => event.target.value && onChange(event.target.value)}
        className={`${inputClass} min-h-11 appearance-none`}
      />
    </FieldShell>
  );
}

export function EditorGroup({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} data-editor-section aria-labelledby={`${id}-title`} className="scroll-mt-16 pt-6 first:pt-4">
      <h3 id={`${id}-title`} className="text-base font-semibold tracking-tight text-neutral-950">
        {title}
      </h3>
      {description && <p className="mt-1 text-xs leading-relaxed text-neutral-500">{description}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

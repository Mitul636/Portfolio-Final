"use client";

import { useFormStatus } from "react-dom";

interface ActionButtonProps {
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
  title?: string;
}

export function ActionButton({
  children,
  className = "",
  disabled = false,
  title,
}: ActionButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending || disabled}
      title={title}
      className={`inline-flex min-h-9 items-center justify-center rounded-lg border border-line px-3 text-xs font-semibold transition-colors hover:border-accent hover:text-accent disabled:cursor-wait disabled:opacity-50 ${className}`}
    >
      {pending ? "Working…" : children}
    </button>
  );
}

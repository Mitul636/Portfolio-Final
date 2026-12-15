import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

const variants = {
  primary:
    "bg-accent text-background hover:bg-foreground disabled:cursor-not-allowed disabled:opacity-50",
  secondary:
    "border border-line bg-transparent text-foreground hover:border-accent hover:text-accent",
  ghost:
    "bg-transparent text-foreground hover:bg-white/5 hover:text-accent",
} as const;

interface ButtonLinkProps extends ComponentProps<typeof Link> {
  variant?: keyof typeof variants;
  children: ReactNode;
}

export function ButtonLink({
  variant = "primary",
  className = "",
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </Link>
  );
}

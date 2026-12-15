"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";

import { loginOwner, type LoginState } from "@/server/actions/auth";

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-accent px-5 text-sm font-semibold text-background transition-colors hover:bg-foreground disabled:cursor-wait disabled:opacity-60"
    >
      {pending ? "Signing in…" : "Sign in securely"}
    </button>
  );
}

export function LoginForm() {
  const [state, formAction] = useActionState<LoginState, FormData>(loginOwner, {});

  return (
    <form action={formAction} className="mt-8 space-y-5" noValidate>
      <label className="grid gap-2">
        <span className="text-sm font-medium">Email address</span>
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          aria-invalid={Boolean(state.fieldErrors?.email)}
          aria-describedby={state.fieldErrors?.email ? "email-error" : undefined}
          className="min-h-12 rounded-xl border border-line bg-background px-4 text-base outline-none transition-colors focus:border-accent"
          placeholder="owner@example.com"
        />
        {state.fieldErrors?.email ? (
          <span id="email-error" className="text-sm text-red-300">
            {state.fieldErrors.email[0]}
          </span>
        ) : null}
      </label>

      <label className="grid gap-2">
        <span className="text-sm font-medium">Password</span>
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          minLength={8}
          aria-invalid={Boolean(state.fieldErrors?.password)}
          aria-describedby={state.fieldErrors?.password ? "password-error" : undefined}
          className="min-h-12 rounded-xl border border-line bg-background px-4 text-base outline-none transition-colors focus:border-accent"
        />
        {state.fieldErrors?.password ? (
          <span id="password-error" className="text-sm text-red-300">
            {state.fieldErrors.password[0]}
          </span>
        ) : null}
      </label>

      {state.error ? (
        <p role="alert" className="rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">
          {state.error}
        </p>
      ) : null}

      <SubmitButton />
    </form>
  );
}

"use client";

import Script from "next/script";
import { useActionState } from "react";

import { submitContactMessage, type ContactActionState } from "@/server/actions/contact";

export function ContactForm({ turnstileSiteKey }: { turnstileSiteKey?: string }) {
  const [state, formAction] = useActionState<ContactActionState, FormData>(
    submitContactMessage,
    {},
  );

  const inputClassName =
    "min-h-12 w-full rounded-xl border border-line bg-background px-4 text-base outline-none transition-colors focus:border-accent";

  return (
    <form action={formAction} className="mt-8 grid gap-5" noValidate>
      <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="grid gap-2">
          <span className="text-sm font-medium">Name</span>
          <input name="name" autoComplete="name" required className={inputClassName} />
          {state.fieldErrors?.name ? (
            <span className="text-sm text-red-300">{state.fieldErrors.name[0]}</span>
          ) : null}
        </label>
        <label className="grid gap-2">
          <span className="text-sm font-medium">Email</span>
          <input name="email" type="email" autoComplete="email" required className={inputClassName} />
          {state.fieldErrors?.email ? (
            <span className="text-sm text-red-300">{state.fieldErrors.email[0]}</span>
          ) : null}
        </label>
      </div>

      <label className="grid gap-2">
        <span className="text-sm font-medium">Subject <span className="text-muted">(optional)</span></span>
        <input name="subject" autoComplete="off" className={inputClassName} />
        {state.fieldErrors?.subject ? (
          <span className="text-sm text-red-300">{state.fieldErrors.subject[0]}</span>
        ) : null}
      </label>

      <label className="grid gap-2">
        <span className="text-sm font-medium">Message</span>
        <textarea name="message" required rows={7} className={`${inputClassName} resize-y py-3`} />
        {state.fieldErrors?.message ? (
          <span className="text-sm text-red-300">{state.fieldErrors.message[0]}</span>
        ) : null}
      </label>

      <label className="flex items-start gap-3 text-sm leading-6 text-muted">
        <input name="consent" type="checkbox" required className="mt-1 h-4 w-4 accent-[#B7F36B]" />
        I agree that this message and my contact details may be stored to respond to my request.
      </label>
      {state.fieldErrors?.consent ? (
        <span className="text-sm text-red-300">{state.fieldErrors.consent[0]}</span>
      ) : null}

      {turnstileSiteKey ? (
        <>
          <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="afterInteractive" />
          <div className="cf-turnstile" data-sitekey={turnstileSiteKey} data-theme="dark" />
        </>
      ) : null}

      {state.error ? (
        <p role="alert" className="rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p role="status" className="rounded-xl border border-accent/30 bg-accent/10 px-4 py-3 text-sm text-accent">
          {state.success}
        </p>
      ) : null}

      <button
        type="submit"
        className="inline-flex min-h-12 w-fit items-center justify-center rounded-full bg-accent px-6 text-sm font-semibold text-background transition-colors hover:bg-foreground"
      >
        Send message
      </button>
    </form>
  );
}

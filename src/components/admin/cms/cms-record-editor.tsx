"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";

import type { CmsModuleConfig } from "@/domain/cms/types";
import type { CmsRecord, RelationOption } from "@/server/repositories/cms";
import { saveCmsRecord, type CmsActionState } from "@/server/actions/cms";
import { AvatarField } from "@/components/admin/cms/avatar-field";

interface CmsRecordEditorProps {
  module: CmsModuleConfig;
  record: CmsRecord | null;
  relationOptions: Record<string, RelationOption[]>;
  linkedIds: Record<string, string[]>;
  onCancel: () => void;
}

function fieldValue(record: CmsRecord | null, name: string, type: string) {
  const value = record?.[name];

  if (type === "json") {
    return JSON.stringify(value ?? {}, null, 2);
  }

  if (value === null || value === undefined) {
    return "";
  }

  if (typeof value === "boolean") {
    return value ? "true" : "false";
  }

  return String(value);
}

function SaveButton({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex min-h-11 items-center justify-center rounded-full bg-accent px-5 text-sm font-semibold text-background transition-colors hover:bg-foreground disabled:cursor-wait disabled:opacity-60"
    >
      {pending ? "Saving…" : children}
    </button>
  );
}

export function CmsRecordEditor({
  module,
  record,
  relationOptions,
  linkedIds,
  onCancel,
}: CmsRecordEditorProps) {
  const [isDirty, setIsDirty] = useState(false);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const avatarFields = module.fields.filter((fieldDefinition) => fieldDefinition.type === "avatar");
  const regularFields = module.fields.filter((fieldDefinition) => fieldDefinition.type !== "avatar");
  const saveAction = saveCmsRecord.bind(null, module.slug, record?.id ?? null);
  const [state, formAction] = useActionState<CmsActionState, FormData>(
    async (previousState, formData) => {
      const result = await saveAction(previousState, formData);

      if (result.success) {
        setIsDirty(false);
      }

      return result;
    },
    {},
  );

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  useEffect(() => {
    const warnUnsavedChanges = (event: BeforeUnloadEvent) => {
      if (!isDirty) {
        return;
      }

      event.preventDefault();
    };

    window.addEventListener("beforeunload", warnUnsavedChanges);
    return () => window.removeEventListener("beforeunload", warnUnsavedChanges);
  }, [isDirty]);

  return (
    <section className="rounded-2xl border border-accent/30 bg-surface" aria-labelledby="editor-heading">
      <div className="flex flex-col gap-4 border-b border-line p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <p className="font-mono text-[0.58rem] uppercase tracking-[0.16em] text-accent">
            {record ? "Edit record" : "New record"}
          </p>
          <h2
            id="editor-heading"
            ref={headingRef}
            tabIndex={-1}
            className="mt-2 font-display text-2xl tracking-[-0.03em] outline-none"
          >
            {record ? String(record[module.titleField] ?? "Untitled") : `Add ${module.label.toLowerCase()}`}
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {record ? (
            <a
              href={`/admin/preview/${module.previewType ?? module.slug}/${record.id}`}
              target="_blank"
              className="inline-flex min-h-9 items-center rounded-lg border border-line px-3 text-xs font-semibold transition-colors hover:border-accent hover:text-accent"
            >
              Preview
            </a>
          ) : null}
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex min-h-9 items-center rounded-lg border border-line px-3 text-xs font-semibold text-muted transition-colors hover:border-foreground"
          >
            Close
          </button>
        </div>
      </div>

      {avatarFields.length > 0 ? (
        <div className="grid gap-6 px-5 pb-0 pt-5 sm:px-6 sm:pt-6">
          {avatarFields.map((fieldDefinition) => (
            <AvatarField
              key={fieldDefinition.name}
              mediaId={
                typeof record?.avatar_media_id === "string" ? record.avatar_media_id : null
              }
              avatarUrl={typeof record?.avatar_url === "string" ? record.avatar_url : null}
              options={relationOptions[fieldDefinition.relation?.table ?? ""] ?? []}
            />
          ))}
        </div>
      ) : null}

      <form action={formAction} onChange={() => setIsDirty(true)}>
        <div
          className={`grid gap-6 p-5 sm:p-6 lg:grid-cols-2 ${
            avatarFields.length > 0 ? "pt-0 sm:pt-0" : ""
          }`}
        >
          {regularFields.map((fieldDefinition) => {
            const error = state.fieldErrors?.[fieldDefinition.name];
            const inputClassName = `min-h-11 w-full rounded-xl border bg-background px-3 text-sm outline-none transition-colors focus:border-accent ${
              error ? "border-red-400" : "border-line"
            }`;
            const value = fieldValue(record, fieldDefinition.name, fieldDefinition.type);

            if (fieldDefinition.type === "textarea" || fieldDefinition.type === "json") {
              return (
                <label key={fieldDefinition.name} className={`grid gap-2 ${fieldDefinition.type === "json" ? "lg:col-span-2" : ""}`}>
                  <span className="text-sm font-medium">
                    {fieldDefinition.label}
                    {fieldDefinition.required ? <span className="ml-1 text-accent">*</span> : null}
                  </span>
                  <textarea
                    name={fieldDefinition.name}
                    defaultValue={value}
                    rows={fieldDefinition.rows ?? 4}
                    required={fieldDefinition.required}
                    aria-invalid={Boolean(error)}
                    className={`${inputClassName} resize-y py-3 font-mono text-xs leading-5`}
                    placeholder={fieldDefinition.placeholder}
                  />
                  {fieldDefinition.help ? <span className="text-xs text-muted">{fieldDefinition.help}</span> : null}
                  {error ? <span className="text-xs text-red-300">{error}</span> : null}
                </label>
              );
            }

            if (fieldDefinition.type === "checkbox") {
              return (
                <label key={fieldDefinition.name} className="flex min-h-11 items-center gap-3 self-end rounded-xl border border-line bg-background px-4 text-sm">
                  <input
                    type="checkbox"
                    name={fieldDefinition.name}
                    defaultChecked={record?.[fieldDefinition.name] === true}
                    className="h-4 w-4 accent-[#B7F36B]"
                  />
                  {fieldDefinition.label}
                </label>
              );
            }

            if (fieldDefinition.type === "select") {
              return (
                <label key={fieldDefinition.name} className="grid gap-2">
                  <span className="text-sm font-medium">
                    {fieldDefinition.label}
                    {fieldDefinition.required ? <span className="ml-1 text-accent">*</span> : null}
                  </span>
                  <select
                    name={fieldDefinition.name}
                    defaultValue={value}
                    required={fieldDefinition.required}
                    aria-invalid={Boolean(error)}
                    className={inputClassName}
                  >
                    <option value="">Select an option</option>
                    {fieldDefinition.options?.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  {error ? <span className="text-xs text-red-300">{error}</span> : null}
                </label>
              );
            }

            if (fieldDefinition.type === "relation" && fieldDefinition.relation) {
              const options = relationOptions[fieldDefinition.relation.table] ?? [];

              return (
                <label key={fieldDefinition.name} className="grid gap-2">
                  <span className="text-sm font-medium">
                    {fieldDefinition.label}
                    {fieldDefinition.required ? <span className="ml-1 text-accent">*</span> : null}
                  </span>
                  <select
                    name={fieldDefinition.name}
                    defaultValue={value}
                    required={fieldDefinition.required}
                    aria-invalid={Boolean(error)}
                    className={inputClassName}
                  >
                    <option value="">None</option>
                    {options.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  {error ? <span className="text-xs text-red-300">{error}</span> : null}
                </label>
              );
            }

            if (fieldDefinition.type === "multi-relation" && fieldDefinition.relation) {
              const options = relationOptions[fieldDefinition.relation.table] ?? [];
              const selectedIds = linkedIds[fieldDefinition.name] ?? [];

              return (
                <fieldset key={fieldDefinition.name} className="grid gap-3 rounded-xl border border-line bg-background p-4 lg:col-span-2">
                  <legend className="px-1 text-sm font-medium">{fieldDefinition.label}</legend>
                  {options.length === 0 ? (
                    <p className="text-xs text-muted">No related records are available.</p>
                  ) : (
                    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {options.map((option) => (
                        <label key={option.value} className="flex items-center gap-3 rounded-lg border border-line px-3 py-2 text-sm">
                          <input
                            type="checkbox"
                            name={fieldDefinition.name}
                            value={option.value}
                            defaultChecked={selectedIds.includes(option.value)}
                            className="h-4 w-4 accent-[#B7F36B]"
                          />
                          <span className="truncate">{option.label}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </fieldset>
              );
            }

            const inputType =
              fieldDefinition.type === "email"
                ? "email"
                : fieldDefinition.type === "date"
                  ? "date"
                  : fieldDefinition.type === "number"
                    ? "number"
                    : fieldDefinition.type === "url"
                      ? "url"
                      : "text";

            return (
              <label key={fieldDefinition.name} className="grid gap-2">
                <span className="text-sm font-medium">
                  {fieldDefinition.label}
                  {fieldDefinition.required ? <span className="ml-1 text-accent">*</span> : null}
                </span>
                <input
                  type={inputType}
                  name={fieldDefinition.name}
                  defaultValue={value}
                  required={fieldDefinition.required}
                  aria-invalid={Boolean(error)}
                  className={inputClassName}
                  placeholder={fieldDefinition.placeholder}
                />
                {fieldDefinition.help ? <span className="text-xs text-muted">{fieldDefinition.help}</span> : null}
                {error ? <span className="text-xs text-red-300">{error}</span> : null}
              </label>
            );
          })}
        </div>

        <div className="flex flex-col gap-4 border-t border-line p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div aria-live="polite" className="min-h-5 text-sm">
            {state.error ? <p className="text-red-300">{state.error}</p> : null}
            {state.fieldErrors?.form ? <p className="text-red-300">{state.fieldErrors.form}</p> : null}
            {state.success ? <p className="text-accent">{state.success}</p> : null}
          </div>
          <div className="flex flex-wrap gap-2">
            {module.publicationField === "publication_status" ? (
              <button
                type="submit"
                name="__save_as_draft"
                value="true"
                className="inline-flex min-h-11 items-center rounded-full border border-line px-5 text-sm font-semibold transition-colors hover:border-accent hover:text-accent"
              >
                Save as draft
              </button>
            ) : null}
            <SaveButton>Save changes</SaveButton>
          </div>
        </div>
      </form>
    </section>
  );
}

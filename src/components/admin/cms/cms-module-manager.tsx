"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { ActionButton } from "@/components/admin/cms/action-button";
import { CmsRecordEditor } from "@/components/admin/cms/cms-record-editor";
import { CmsStatusBadge } from "@/components/admin/cms/cms-status-badge";
import type { CmsModuleConfig } from "@/domain/cms/types";
import {
  archiveCmsRecord,
  deleteCmsRecord,
  reorderCmsRecords,
  restoreCmsRecord,
  setCmsPublication,
  setContentReview,
} from "@/server/actions/cms";
import type { CmsRecord, RelationOption } from "@/server/repositories/cms";

interface CmsModuleManagerProps {
  module: CmsModuleConfig;
  records: CmsRecord[];
  relationOptions: Record<string, RelationOption[]>;
  linkedRelations: Record<string, Record<string, string[]>>;
  reviewedRecordIds: string[];
}

type StatusFilter = "all" | "draft" | "published" | "archived";

function getRecordStatus(module: CmsModuleConfig, record: CmsRecord) {
  if (!module.publicationField) {
    return "private" as const;
  }

  if (module.publicationField === "publication_status") {
    return (record.publication_status ?? "draft") as "draft" | "published" | "archived";
  }

  return record[module.publicationField] === true ? ("published" as const) : ("draft" as const);
}

function recordTitle(module: CmsModuleConfig, record: CmsRecord) {
  const value = record[module.titleField];
  return value ? String(value) : "Untitled";
}

export function CmsModuleManager({
  module,
  records,
  relationOptions,
  linkedRelations,
  reviewedRecordIds,
}: CmsModuleManagerProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [editorRecordId, setEditorRecordId] = useState<string | null>(
    module.singleton ? (records[0]?.id ?? null) : null,
  );
  const [isCreating, setIsCreating] = useState(module.singleton === true && records.length === 0);

  const visibleRecords = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return records.filter((record) => {
      const status = getRecordStatus(module, record);
      const matchesStatus = statusFilter === "all" || status === statusFilter;
      const searchableValues = (module.searchableFields ?? [module.titleField]).map((field) =>
        String(record[field] ?? ""),
      );
      const matchesSearch =
        !normalizedSearch ||
        searchableValues.some((value) => value.toLowerCase().includes(normalizedSearch));

      return matchesStatus && matchesSearch;
    });
  }, [module, records, search, statusFilter]);

  const selectedRecord =
    editorRecordId === null ? null : (records.find((record) => record.id === editorRecordId) ?? null);

  const editorAnchorRef = useRef<HTMLDivElement | null>(null);
  const previousEditorStateRef = useRef<{ editorRecordId: string | null; isCreating: boolean } | null>(
    null,
  );

  useEffect(() => {
    const previousState = previousEditorStateRef.current;
    previousEditorStateRef.current = { editorRecordId, isCreating };

    if (!previousState) {
      return;
    }

    const didChange =
      previousState.editorRecordId !== editorRecordId || previousState.isCreating !== isCreating;
    const isEditorOpen = isCreating || editorRecordId !== null;

    if (!didChange || !isEditorOpen) {
      return;
    }

    const anchor = editorAnchorRef.current;

    if (!anchor) {
      return;
    }

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    anchor.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
  }, [editorRecordId, isCreating]);

  const closeEditor = () => {
    setEditorRecordId(null);
    setIsCreating(false);
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
        <label className="grid gap-2">
          <span className="font-mono text-[0.58rem] uppercase tracking-[0.14em] text-muted">Search records</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={`Search ${module.label.toLowerCase()}`}
            className="min-h-11 rounded-xl border border-line bg-surface px-4 text-sm outline-none transition-colors focus:border-accent"
          />
        </label>
        <label className="grid gap-2">
          <span className="font-mono text-[0.58rem] uppercase tracking-[0.14em] text-muted">Status</span>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
            className="min-h-11 rounded-xl border border-line bg-surface px-4 text-sm outline-none transition-colors focus:border-accent"
          >
            <option value="all">All statuses</option>
            <option value="draft">Draft / private</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </label>
      </div>

      {!module.singleton ? (
        <button
          type="button"
          onClick={() => {
            setEditorRecordId(null);
            setIsCreating(true);
          }}
          className="inline-flex min-h-11 items-center rounded-full bg-accent px-5 text-sm font-semibold text-background transition-colors hover:bg-foreground"
        >
          Add {module.label.toLowerCase()}
        </button>
      ) : null}

      {isCreating || selectedRecord ? (
        <div ref={editorAnchorRef} className="scroll-mt-24">
          <CmsRecordEditor
            key={isCreating ? "new" : (selectedRecord?.id ?? "new")}
            module={module}
            record={isCreating ? null : selectedRecord}
            relationOptions={relationOptions}
            linkedIds={selectedRecord ? (linkedRelations[selectedRecord.id] ?? {}) : {}}
            onCancel={closeEditor}
          />
        </div>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-line">
        {visibleRecords.length > 0 ? (
          <div className="divide-y divide-line">
            {visibleRecords.map((record, index) => {
              const status = getRecordStatus(module, record);
              const isPublished = status === "published";
              const isArchived = status === "archived";
              const recordIds = records.map((item) => item.id);

              return (
                <article key={record.id} className="p-4 sm:p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <CmsStatusBadge status={status} />
                        {module.orderField ? (
                          <span className="font-mono text-[0.56rem] uppercase tracking-[0.12em] text-muted">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                        ) : null}
                      </div>
                      <h2 className="mt-3 truncate font-display text-xl tracking-[-0.025em]">
                        {recordTitle(module, record)}
                      </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {module.orderField ? (
                        <>
                          <form action={reorderCmsRecords.bind(null, module.slug)}>
                            <input type="hidden" name="record_ids" value={JSON.stringify(recordIds)} />
                            <input type="hidden" name="current_index" value={records.findIndex((item) => item.id === record.id)} />
                            <input type="hidden" name="target_index" value={Math.max(0, records.findIndex((item) => item.id === record.id) - 1)} />
                            <ActionButton disabled={index === 0} title="Move up">
                              Move up
                            </ActionButton>
                          </form>
                          <form action={reorderCmsRecords.bind(null, module.slug)}>
                            <input type="hidden" name="record_ids" value={JSON.stringify(recordIds)} />
                            <input type="hidden" name="current_index" value={records.findIndex((item) => item.id === record.id)} />
                            <input type="hidden" name="target_index" value={Math.min(records.length - 1, records.findIndex((item) => item.id === record.id) + 1)} />
                            <ActionButton disabled={index === records.length - 1} title="Move down">
                              Move down
                            </ActionButton>
                          </form>
                        </>
                      ) : null}

                      <button
                        type="button"
                        onClick={() => {
                          setIsCreating(false);
                          setEditorRecordId(record.id);
                        }}
                        className="inline-flex min-h-9 items-center rounded-lg border border-line px-3 text-xs font-semibold transition-colors hover:border-accent hover:text-accent"
                      >
                        Edit
                      </button>

                      {module.publicationField ? (
                        <>
                          {reviewedRecordIds.includes(record.id) ? (
                            <form action={setContentReview.bind(null, module.slug, record.id, false)}>
                              <ActionButton title="Mark as awaiting review">Reviewed ✓</ActionButton>
                            </form>
                          ) : (
                            <form action={setContentReview.bind(null, module.slug, record.id, true)}>
                              <ActionButton title="Mark this record as reviewed">Mark reviewed</ActionButton>
                            </form>
                          )}
                          {isPublished ? (
                            <form action={setCmsPublication.bind(null, module.slug, record.id, "draft")}>
                              <ActionButton>Unpublish</ActionButton>
                            </form>
                          ) : (
                            <form action={setCmsPublication.bind(null, module.slug, record.id, "published")}>
                              <ActionButton>Publish</ActionButton>
                            </form>
                          )}
                          {isArchived ? (
                            <form action={restoreCmsRecord.bind(null, module.slug, record.id)}>
                              <ActionButton>Restore</ActionButton>
                            </form>
                          ) : (
                            <form action={archiveCmsRecord.bind(null, module.slug, record.id)}>
                              <ActionButton>Archive</ActionButton>
                            </form>
                          )}
                        </>
                      ) : null}

      {!module.singleton || records.length === 0 ? (

                        <form
                          action={deleteCmsRecord.bind(null, module.slug, record.id)}
                          onSubmit={(event) => {
                            if (!window.confirm(`Delete ${recordTitle(module, record)}?`)) {
                              event.preventDefault();
                            }
                          }}
                        >
                          <ActionButton className="hover:border-red-300 hover:text-red-300">Delete</ActionButton>
                        </form>
                      ) : null}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="px-6 py-16 text-center">
            <p className="font-display text-2xl">No matching records.</p>
            <p className="mt-2 text-sm text-muted">Adjust the filters or add a new record.</p>
          </div>
        )}
      </div>
    </div>
  );
}

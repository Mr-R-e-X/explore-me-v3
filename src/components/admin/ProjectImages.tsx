"use client";

import { ImagePlus, Trash2, Upload } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import { uploadMedia } from "@/app/admin/actions";
import type { ProjectImage } from "@/lib/content/schema";
import { useConfirm } from "./AlertDialog";
import { newId, useEditor, useField } from "./editor-context";
import { TextField } from "./fields";
import { SortableList } from "./Sortable";
import { btn } from "./styles";
import { useFileDrop } from "./useFileDrop";

const MAX_IMAGES = 8;
const TYPES = ["image/webp", "image/png", "image/jpeg", "image/avif"];
const MAX_BYTES = 4 * 1024 * 1024;

/** Screenshots for one project: multi-file upload to Cloudinary, reorder, alt text + caption. */
export function ProjectImagesField({ base, index }: { base: "projects" | "workProjects"; index: number }) {
  const path = [base, index, "images"];
  const { value: images = [], onChange } = useField<ProjectImage[]>(path);
  const projectId = useField<string>([base, index, "id"]).value;
  const title = useField<string>([base, index, "title"]).value;
  const { update } = useEditor();
  const confirm = useConfirm();
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const [busy, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);
  const remaining = MAX_IMAGES - images.length;

  function onFiles(files: File[]) {
    if (files.length === 0) return;
    const valid = files.filter((f) => TYPES.includes(f.type) && f.size <= MAX_BYTES);
    const skipped = files.length - valid.length;
    const batch = valid.slice(0, Math.max(0, remaining));
    const problems: string[] = [];
    if (skipped) problems.push(`${skipped} file(s) skipped: use WebP, PNG, JPEG or AVIF up to 4 MB.`);
    if (valid.length > batch.length) problems.push(`Only ${MAX_IMAGES} screenshots per project.`);
    setError(problems.join(" ") || null);
    if (batch.length === 0) return;

    startTransition(async () => {
      for (const [n, file] of batch.entries()) {
        setProgress(`Uploading ${n + 1} of ${batch.length}…`);
        const fd = new FormData();
        fd.set("kind", "project");
        fd.set("projectId", projectId);
        fd.set("file", file);
        const res = await uploadMedia(fd);
        if (!res.ok) {
          setError(res.error);
          break;
        }
        const image: ProjectImage = {
          id: newId("img"),
          url: res.data.url,
          alt: `${title || "Project"} screenshot`,
          caption: "",
          tag: "",
        };
        update(path, (prev) => [...((prev as ProjectImage[] | undefined) ?? []), image]);
      }
      setProgress(null);
    });
  }

  const { dragging, handlers } = useFileDrop(onFiles, busy || remaining <= 0);

  return (
    <div className="space-y-3">
      <div>
        <p className="text-xs font-medium tracking-wide text-muted">Screenshots</p>
        <p className="text-xs text-muted">
          Shown as a looping strip on the card. Add a caption naming the feature each one shows, and an optional tag (e.g. the role it is for).
        </p>
      </div>

      <SortableList
        items={images}
        getId={(img) => img.id}
        onReorder={onChange}
        renderItem={(img, i, handle) => (
          <div className="mb-3 flex gap-3 rounded-lg border border-line bg-surface p-3">
            <div className="flex flex-col items-center gap-1">
              {handle}
              <span className="font-mono text-xs text-muted">{i + 1}</span>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element -- admin preview of the raw upload */}
            <img src={img.url} alt="" className="h-20 w-32 shrink-0 rounded border border-line object-contain" />
            <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-2">
              <TextField path={[...path, i, "alt"]} label="Alt text" />
              <TextField path={[...path, i, "tag"]} label="Tag (optional)" placeholder="admin" />
              <TextField
                path={[...path, i, "caption"]}
                label="Caption (optional)"
                placeholder="PC Builder: live compatibility checks"
              />
            </div>
            <button
              type="button"
              aria-label={`Remove screenshot ${i + 1}`}
              className="inline-flex size-8 shrink-0 items-center justify-center rounded text-muted transition-colors hover:bg-accent-soft hover:text-accent-ink"
              onClick={async () => {
                const ok = await confirm({
                  title: "Remove this screenshot?",
                  description: "It's removed from the draft. Save or publish to keep the change.",
                  confirmLabel: "Remove",
                  tone: "danger",
                });
                if (ok) onChange(images.filter((x) => x.id !== img.id));
              }}
            >
              <Trash2 className="size-4" aria-hidden="true" />
            </button>
          </div>
        )}
      />

      {remaining > 0 && (
        <div
          {...handlers}
          aria-busy={busy}
          className={`flex flex-wrap items-center gap-4 rounded-lg border border-dashed p-4 transition-colors ${
            dragging ? "border-accent bg-accent-soft" : "border-line hover:border-line-strong"
          }`}
        >
          <ImagePlus className="size-6 text-muted" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="text-sm">{dragging ? "Drop to upload" : "Drop screenshots here, or browse"}</p>
            <p className="text-xs text-muted">
              WebP, PNG, JPEG or AVIF · up to 4 MB each · {remaining} slot{remaining === 1 ? "" : "s"} left · 16:10 works
              best
            </p>
          </div>
          <button type="button" disabled={busy} onClick={() => inputRef.current?.click()} className={btn.secondary}>
            <Upload className="size-4" aria-hidden="true" />
            {progress ?? "Upload"}
          </button>
          <input
            ref={inputRef}
            type="file"
            multiple
            className="sr-only"
            accept={TYPES.join(",")}
            onChange={(e) => {
              onFiles(Array.from(e.target.files ?? []));
              e.target.value = "";
            }}
          />
        </div>
      )}
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}

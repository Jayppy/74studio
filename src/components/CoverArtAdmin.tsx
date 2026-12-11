import { useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowDown, ArrowUp, Eye, EyeOff, ImagePlus, Plus, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { saveCoverArt } from "@/lib/admin-settings.functions";
import { extractErrorMessage } from "@/lib/errors";
import {
  COVER_ART_SETTINGS_KEY,
  INITIAL_COVER_ART,
  coverArtInputSchema,
  parseCoverArtSetting,
  type CoverArtAspect,
  type CoverArtItem,
} from "@/lib/cover-art";

const field =
  "mt-1 w-full rounded-sm border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-steel";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);
const ALLOWED_IMAGE_EXT = /\.(jpe?g|png|webp|gif|avif)$/i;
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

type CoverArtDraft = {
  id: string | null;
  title: string;
  client: string;
  medium: string;
  imageUrl: string;
  notes: string;
  aspectRatio: CoverArtAspect;
  visible: boolean;
};

const EMPTY_DRAFT: CoverArtDraft = {
  id: null,
  title: "",
  client: "",
  medium: "Digital Illustration · Non-AI",
  imageUrl: "",
  notes: "",
  aspectRatio: "square",
  visible: true,
};

function makeArtworkId(title: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
  return `${base || "artwork"}-${crypto.randomUUID().slice(0, 6)}`;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Could not read image file."));
    };
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });
}

async function compressArtworkToDataUrl(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not read image file."));
      el.src = objectUrl;
    });
    const maxDim = 1400;
    const largest = Math.max(img.naturalWidth, img.naturalHeight, 1);
    const scale = largest > maxDim ? maxDim / largest : 1;
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return readFileAsDataUrl(file);
    ctx.drawImage(img, 0, 0, width, height);
    for (const quality of [0.85, 0.74, 0.64]) {
      const webp = canvas.toDataURL("image/webp", quality);
      if (webp.startsWith("data:image/webp") && webp.length <= 420_000) return webp;
    }
    for (const quality of [0.84, 0.72]) {
      const jpeg = canvas.toDataURL("image/jpeg", quality);
      if (jpeg.length <= 500_000 || quality === 0.72) return jpeg;
    }
    return canvas.toDataURL("image/jpeg", 0.72);
  } catch {
    return readFileAsDataUrl(file);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function uploadArtworkImage(file: File): Promise<string> {
  const typeOk = file.type ? ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase()) : false;
  const extOk = ALLOWED_IMAGE_EXT.test(file.name);
  if (!typeOk && !extOk) {
    throw new Error("Choose a JPG, PNG, WebP, GIF, or AVIF image.");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Image must be 10 MB or smaller.");
  }
  const ext =
    file.name
      .split(".")
      .pop()
      ?.toLowerCase()
      .replace(/[^a-z0-9]/g, "") || "webp";
  const path = `cover-art/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
  try {
    const { error } = await supabase.storage.from("blog-covers").upload(path, file, {
      cacheControl: "31536000",
      upsert: false,
      contentType: file.type || "image/jpeg",
    });
    if (!error) {
      const { data } = supabase.storage.from("blog-covers").getPublicUrl(path);
      if (data?.publicUrl) {
        try {
          const check = await fetch(data.publicUrl, { method: "HEAD" });
          if (check.ok) return data.publicUrl;
        } catch {
          /* Fall back if public URL isn't reachable directly. */
        }
      }
    }
  } catch {
    /* Fall back to optimized inline image when storage bucket is not configured. */
  }
  return compressArtworkToDataUrl(file);
}

async function detectAspectRatio(file: File): Promise<CoverArtAspect> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not read image dimensions."));
      el.src = objectUrl;
    });
    const ratio = img.naturalWidth / Math.max(1, img.naturalHeight);
    if (ratio > 1.15) return "landscape";
    if (ratio < 0.88) return "portrait";
    return "square";
  } catch {
    return "square";
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function CoverArtAdmin() {
  const qc = useQueryClient();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const query = useQuery({
    queryKey: ["admin-cover-art"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("pricing_settings")
        .select("value")
        .eq("key", COVER_ART_SETTINGS_KEY)
        .maybeSingle();
      if (error) throw error;
      return {
        persisted: !!data?.value,
        items: data?.value ? parseCoverArtSetting(data.value) : [...INITIAL_COVER_ART],
      };
    },
  });

  const [draft, setDraft] = useState<CoverArtDraft>(EMPTY_DRAFT);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const runSaveCoverArt = useServerFn(saveCoverArt);

  const items = useMemo(() => query.data?.items ?? [...INITIAL_COVER_ART], [query.data]);

  async function persistCoverArt(nextList: CoverArtItem[], successMessage: string) {
    setBusy(true);
    try {
      const normalized = nextList.map((item, idx) => ({ ...item, position: idx }));
      await runSaveCoverArt({ data: { items: normalized } });
      toast.success(successMessage);
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["admin-cover-art"] }),
        qc.invalidateQueries({ queryKey: ["cover-art"] }),
      ]);
      await router.invalidate();
    } catch (error) {
      toast.error(extractErrorMessage(error, "Could not save cover art. Please try again."));
    } finally {
      setBusy(false);
    }
  }

  async function handleArtworkFile(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const [url, aspect] = await Promise.all([uploadArtworkImage(file), detectAspectRatio(file)]);
      setDraft((prev) => ({
        ...prev,
        imageUrl: url,
        aspectRatio: prev.id ? prev.aspectRatio : aspect,
      }));
      toast.success("Artwork image uploaded");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not upload artwork.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = coverArtInputSchema.safeParse({
      ...(draft.id ? { id: draft.id } : {}),
      title: draft.title,
      client: draft.client || "74 STUDIO",
      medium: draft.medium || "Digital Illustration · Non-AI",
      imageUrl: draft.imageUrl,
      notes: draft.notes || undefined,
      aspectRatio: draft.aspectRatio,
      visible: draft.visible,
    });

    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Please complete the cover art details.");
      return;
    }

    const v = parsed.data;
    const isEditing = !!draft.id;
    const targetId = draft.id ?? makeArtworkId(v.title);

    const nextItem: CoverArtItem = {
      id: targetId,
      title: v.title,
      client: v.client,
      medium: v.medium,
      imageUrl: v.imageUrl,
      ...(v.notes ? { notes: v.notes } : {}),
      ...(v.aspectRatio ? { aspectRatio: v.aspectRatio } : {}),
      visible: v.visible,
      position: isEditing
        ? (items.find((item) => item.id === targetId)?.position ?? items.length)
        : 0,
    };

    const nextList = isEditing
      ? items.map((item) => (item.id === targetId ? nextItem : item))
      : [nextItem, ...items];

    await persistCoverArt(
      nextList,
      isEditing ? `Updated "${v.title}"` : `Added "${v.title}" to Cover Art`,
    );
    setDraft(EMPTY_DRAFT);
  }

  function startEdit(item: CoverArtItem) {
    setDraft({
      id: item.id,
      title: item.title,
      client: item.client,
      medium: item.medium,
      imageUrl: item.imageUrl,
      notes: item.notes ?? "",
      aspectRatio: item.aspectRatio ?? "square",
      visible: item.visible,
    });
  }

  async function moveItem(index: number, direction: -1 | 1) {
    const swapIndex = index + direction;
    if (swapIndex < 0 || swapIndex >= items.length) return;
    const copy = [...items];
    const current = copy[index];
    const target = copy[swapIndex];
    if (!current || !target) return;
    copy[index] = target;
    copy[swapIndex] = current;
    await persistCoverArt(copy, "Updated cover art order");
  }

  async function toggleVisibility(item: CoverArtItem) {
    const nextList = items.map((entry) =>
      entry.id === item.id ? { ...entry, visible: !entry.visible } : entry,
    );
    await persistCoverArt(
      nextList,
      item.visible ? `Hid "${item.title}"` : `Published "${item.title}"`,
    );
  }

  async function deleteItem(item: CoverArtItem) {
    if (!confirm(`Remove "${item.title}" from the Cover Art showcase?`)) return;
    const nextList = items.filter((entry) => entry.id !== item.id);
    await persistCoverArt(nextList, `Removed "${item.title}"`);
    if (draft.id === item.id) setDraft(EMPTY_DRAFT);
  }

  if (query.isPending) return <p className="mt-10 text-muted-foreground">Loading cover art…</p>;
  if (query.error) {
    return (
      <p className="mt-10 text-destructive">Could not load cover art: {query.error.message}</p>
    );
  }

  return (
    <div className="mt-10 space-y-8">
      <section className="rounded-sm border border-steel/50 bg-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="eyebrow text-steel">
              {draft.id ? "Editing Existing Artwork" : "Add Cover Art"}
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold uppercase">
              {draft.id ? `Update · ${draft.title}` : "Publish Human-Designed Artwork"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Visible artwork pieces appear in the Cover Art tab on both the Homepage and Portfolio
              pages.
            </p>
          </div>
          {!query.data?.persisted ? (
            <button
              type="button"
              disabled={busy || uploading}
              onClick={() => persistCoverArt(items, "Synced initial 8 studio artworks to database")}
              className="btn-line"
            >
              Sync initial {INITIAL_COVER_ART.length} artworks to DB
            </button>
          ) : items.length === 0 ? (
            <button
              type="button"
              disabled={busy || uploading}
              onClick={() =>
                persistCoverArt([...INITIAL_COVER_ART], "Restored initial studio cover artworks")
              }
              className="btn-line"
            >
              <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
              Restore studio defaults
            </button>
          ) : null}
        </div>

        <form onSubmit={handleSubmit} className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <span className="eyebrow">Artwork Image *</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,image/avif,.jpg,.jpeg,.png,.webp,.gif,.avif"
              className="sr-only"
              disabled={uploading || busy}
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                await handleArtworkFile(file);
              }}
            />
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={async (e) => {
                e.preventDefault();
                setDragOver(false);
                if (uploading || busy) return;
                await handleArtworkFile(e.dataTransfer.files?.[0]);
              }}
              className={`mt-2 rounded-sm border bg-background p-4 transition ${
                dragOver ? "border-steel bg-steel-soft" : "border-border"
              }`}
            >
              {draft.imageUrl ? (
                <div className="flex flex-wrap items-center gap-5">
                  <img
                    src={draft.imageUrl}
                    alt={draft.title || "Cover art preview"}
                    className="h-36 w-36 rounded-sm border border-border bg-black object-contain"
                  />
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      className="btn-line"
                      disabled={uploading || busy}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      {uploading ? "Uploading…" : "Replace image"}
                    </button>
                    <button
                      type="button"
                      className="btn-line"
                      disabled={uploading || busy}
                      onClick={() => setDraft((prev) => ({ ...prev, imageUrl: "" }))}
                    >
                      Remove image
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={uploading || busy}
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full cursor-pointer flex-col items-center justify-center rounded-sm border border-dashed border-border bg-card/50 px-6 py-8 text-center transition hover:border-steel disabled:opacity-60"
                >
                  <ImagePlus className="mb-2 h-6 w-6 text-steel" aria-hidden="true" />
                  <span className="font-display text-sm font-semibold uppercase tracking-wider text-foreground">
                    {uploading ? "Uploading artwork…" : "Upload cover artwork"}
                  </span>
                  <span className="mt-1.5 text-xs text-muted-foreground">
                    Click to browse or drag &amp; drop · JPG, PNG, WebP, GIF, or AVIF up to 10 MB
                  </span>
                </button>
              )}
            </div>
            <label className="mt-3 block text-xs text-muted-foreground">
              Or paste an image URL / asset path:
              <input
                type="text"
                className={field}
                value={draft.imageUrl}
                onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })}
                placeholder="https://... or /portfolio-cover-art/..."
              />
            </label>
          </div>

          <label className="block text-sm">
            <span className="eyebrow">Artwork Title *</span>
            <input
              type="text"
              required
              className={field}
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              placeholder="e.g. Midnight Pier Cover Art"
            />
          </label>

          <label className="block text-sm">
            <span className="eyebrow">Artist / Client</span>
            <input
              type="text"
              className={field}
              value={draft.client}
              onChange={(e) => setDraft({ ...draft, client: e.target.value })}
              placeholder="e.g. Release Key Visual or Artist Name"
            />
          </label>

          <label className="block text-sm">
            <span className="eyebrow">Medium / Format</span>
            <input
              type="text"
              className={field}
              value={draft.medium}
              onChange={(e) => setDraft({ ...draft, medium: e.target.value })}
              placeholder="e.g. Digital Illustration · Non-AI"
            />
          </label>

          <label className="block text-sm">
            <span className="eyebrow">Card Crop Framing</span>
            <select
              className={field}
              value={draft.aspectRatio}
              onChange={(e) =>
                setDraft({ ...draft, aspectRatio: e.target.value as CoverArtAspect })
              }
            >
              <option value="square">Square (1:1 Album / Single)</option>
              <option value="portrait">Portrait (Character / Poster)</option>
              <option value="landscape">Landscape (Sheet / Concept Study)</option>
            </select>
          </label>

          <label className="block text-sm sm:col-span-2">
            <span className="eyebrow">Creative Notes (optional)</span>
            <textarea
              rows={3}
              className={field}
              value={draft.notes}
              onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
              placeholder="Brief creative direction or medium note shown inside the artwork lightbox…"
            />
          </label>

          <label className="flex cursor-pointer items-center gap-3 text-sm sm:col-span-2">
            <input
              type="checkbox"
              className="h-4 w-4 accent-[var(--steel)]"
              checked={draft.visible}
              onChange={(e) => setDraft({ ...draft, visible: e.target.checked })}
            />
            Show publicly in Homepage &amp; Portfolio Cover Art tab
          </label>

          <div className="flex flex-wrap gap-3 sm:col-span-2">
            <button type="submit" disabled={busy || uploading} className="btn-chrome">
              <Plus className="mr-1.5 h-4 w-4" />
              {busy ? "Saving…" : draft.id ? "Save artwork changes" : "Add cover art"}
            </button>
            {draft.id && (
              <button
                type="button"
                disabled={busy || uploading}
                onClick={() => setDraft(EMPTY_DRAFT)}
                className="btn-line"
              >
                Cancel edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="rounded-sm border border-border bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow">Managed Cover Artworks</p>
            <h3 className="mt-1 font-display text-xl font-bold uppercase">
              Showcase Gallery ({items.length})
            </h3>
          </div>
        </div>

        {items.length === 0 ? (
          <p className="mt-6 text-sm text-muted-foreground">
            No artworks in your showcase list yet. Upload one above or restore studio defaults.
          </p>
        ) : (
          <ul className="mt-6 space-y-4">
            {items.map((item, index) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-border bg-background p-4"
              >
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-20 w-24 shrink-0 rounded-sm border border-border bg-black object-cover"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <p className="font-display text-lg font-bold uppercase">{item.title}</p>
                      <span
                        className={`font-mono text-[11px] uppercase tracking-wider ${
                          item.visible ? "text-steel" : "text-muted-foreground"
                        }`}
                      >
                        {item.visible ? "Visible" : "Hidden"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {item.client} · {item.medium}
                    </p>
                    {item.notes && (
                      <p className="mt-1.5 line-clamp-1 text-xs text-foreground/75">{item.notes}</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={busy || index === 0}
                    onClick={() => moveItem(index, -1)}
                    aria-label={`Move ${item.title} up`}
                    className="btn-line px-2.5 py-1.5 text-xs disabled:opacity-40"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={busy || index === items.length - 1}
                    onClick={() => moveItem(index, 1)}
                    aria-label={`Move ${item.title} down`}
                    className="btn-line px-2.5 py-1.5 text-xs disabled:opacity-40"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => toggleVisibility(item)}
                    className="btn-line px-3 py-1.5 text-xs"
                    title={item.visible ? "Hide from showcase" : "Show in showcase"}
                  >
                    {item.visible ? (
                      <>
                        <EyeOff className="mr-1 inline h-3.5 w-3.5" /> Hide
                      </>
                    ) : (
                      <>
                        <Eye className="mr-1 inline h-3.5 w-3.5" /> Show
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => startEdit(item)}
                    className="btn-line px-3 py-1.5 text-xs"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => deleteItem(item)}
                    aria-label={`Delete ${item.title}`}
                    className="btn-line px-2.5 py-1.5 text-xs text-destructive hover:border-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

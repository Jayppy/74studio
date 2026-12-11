import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { PricingAdmin } from "@/components/PricingAdmin";
import { ReviewsAdmin } from "@/components/ReviewsAdmin";
import { CoverArtAdmin } from "@/components/CoverArtAdmin";

export const Route = createFileRoute("/_authenticated/admin")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Studio admin | 74 Studio" },
      {
        name: "description",
        content: "Manage blog articles, pricing and project inquiries for 74 Studio.",
      },
      { property: "og:title", content: "Studio admin | 74 Studio" },
      {
        property: "og:description",
        content: "Manage blog articles, pricing and project inquiries for 74 Studio.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Admin,
});

type Post = Tables<"posts">;
const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);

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

async function compressImageToDataUrl(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not read image file."));
      el.src = objectUrl;
    });
    const maxW = 1200;
    const scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return readFileAsDataUrl(file);
    ctx.drawImage(img, 0, 0, width, height);
    for (const quality of [0.82, 0.72, 0.62]) {
      const webp = canvas.toDataURL("image/webp", quality);
      if (webp.startsWith("data:image/webp") && webp.length <= 350_000) return webp;
    }
    for (const quality of [0.82, 0.7]) {
      const jpeg = canvas.toDataURL("image/jpeg", quality);
      if (jpeg.length <= 450_000 || quality === 0.7) return jpeg;
    }
    return canvas.toDataURL("image/jpeg", 0.7);
  } catch {
    return readFileAsDataUrl(file);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function uploadCoverImage(file: File): Promise<string> {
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
  const path = `covers/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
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
  return compressImageToDataUrl(file);
}

function Admin() {
  const qc = useQueryClient();
  const router = useRouter();
  const coverInputRef = useRef<HTMLInputElement>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [tab, setTab] = useState<"posts" | "inquiries" | "pricing" | "reviews" | "cover-art">(
    "posts",
  );
  const [editing, setEditing] = useState<Partial<Post> | null>(null);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [dragOverCover, setDragOverCover] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) {
        setIsAdmin(false);
        return;
      }
      const { data: ok } = await supabase.rpc("has_role", {
        _user_id: data.user.id,
        _role: "admin",
      });
      setIsAdmin(!!ok);
    });
  }, []);

  const posts = useQuery({
    queryKey: ["admin-posts"],
    enabled: !!isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("posts")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const inquiries = useQuery({
    queryKey: ["admin-inquiries"],
    enabled: !!isAdmin && tab === "inquiries",
    queryFn: async () => {
      const { data, error } = await supabase
        .from("inquiries")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    window.location.replace("/auth");
  }

  async function handleCoverFile(file: File | undefined) {
    if (!file) return;
    setUploadingCover(true);
    try {
      const url = await uploadCoverImage(file);
      setEditing((prev) => (prev ? { ...prev, cover_url: url } : prev));
      toast.success("Cover image uploaded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not upload image.");
    } finally {
      setUploadingCover(false);
    }
  }

  async function save(publish: boolean) {
    if (!editing?.title?.trim()) {
      toast.error("Add a title");
      return;
    }
    const row = {
      title: editing.title.trim(),
      slug: slugify(editing.slug || editing.title),
      excerpt: editing.excerpt ?? "",
      content: editing.content ?? "",
      cover_url: editing.cover_url || null,
      published: publish,
      published_at: publish ? (editing.published_at ?? new Date().toISOString()) : null,
      updated_at: new Date().toISOString(),
    };
    const res = editing.id
      ? await supabase.from("posts").update(row).eq("id", editing.id)
      : await supabase.from("posts").insert(row);
    if (res.error) {
      toast.error(res.error.message);
      return;
    }
    toast.success(publish ? "Article published" : "Draft saved");
    setEditing(null);
    await qc.invalidateQueries({ queryKey: ["admin-posts"] });
    await qc.invalidateQueries({ queryKey: ["posts"] });
    router.invalidate();
  }

  async function remove(id: string) {
    if (!confirm("Delete this article permanently?")) return;
    const { error } = await supabase.from("posts").delete().eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    qc.invalidateQueries({ queryKey: ["admin-posts"] });
  }

  const field =
    "mt-2 w-full rounded-sm border border-input bg-card px-4 py-3 outline-none focus:border-primary";

  if (isAdmin === null) return <p className="studio-frame py-24 text-muted-foreground">Loading…</p>;
  if (!isAdmin)
    return (
      <section className="studio-frame py-24">
        <div className="max-w-xl">
          <h1 className="text-3xl font-bold uppercase">No admin access</h1>
          <p className="mt-4 text-muted-foreground">This account isn't the studio admin.</p>
          <button className="btn-line mt-8" onClick={signOut}>
            Sign out
          </button>
        </div>
      </section>
    );

  return (
    <section className="studio-frame min-w-0 py-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-bold uppercase">Studio admin</h1>
        <button className="btn-line" onClick={signOut}>
          Sign out
        </button>
      </div>
      <div className="mt-8 flex flex-wrap gap-2">
        {(["posts", "inquiries", "pricing", "reviews", "cover-art"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-sm border px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] ${tab === t ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground"}`}
          >
            {t === "posts"
              ? "Blog articles"
              : t === "inquiries"
                ? "Project inquiries"
                : t === "pricing"
                  ? "Pricing rates"
                  : t === "reviews"
                    ? "Client reviews"
                    : "Cover art"}
          </button>
        ))}
      </div>

      {tab === "posts" &&
        (editing ? (
          <div className="mt-10 space-y-5">
            <label className="block">
              <span className="eyebrow">Title</span>
              <input
                className={field}
                value={editing.title ?? ""}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              />
            </label>
            <label className="block">
              <span className="eyebrow">URL slug (optional)</span>
              <input
                className={field}
                value={editing.slug ?? ""}
                placeholder={slugify(editing.title ?? "")}
                onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
              />
            </label>
            <label className="block">
              <span className="eyebrow">Short summary</span>
              <textarea
                rows={2}
                className={field}
                value={editing.excerpt ?? ""}
                onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
              />
            </label>
            <div className="block">
              <span className="eyebrow">Cover image (optional)</span>
              <input
                ref={coverInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif,image/avif,.jpg,.jpeg,.png,.webp,.gif,.avif"
                className="sr-only"
                disabled={uploadingCover}
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  await handleCoverFile(file);
                }}
              />
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverCover(true);
                }}
                onDragLeave={() => setDragOverCover(false)}
                onDrop={async (e) => {
                  e.preventDefault();
                  setDragOverCover(false);
                  if (uploadingCover) return;
                  await handleCoverFile(e.dataTransfer.files?.[0]);
                }}
                className={`mt-2 rounded-sm border bg-card p-4 transition ${
                  dragOverCover ? "border-steel bg-steel-soft" : "border-border"
                }`}
              >
                {editing.cover_url ? (
                  <div className="space-y-4">
                    <img
                      src={editing.cover_url}
                      alt="Blog cover preview"
                      className="aspect-video w-full max-w-md rounded-sm border border-border object-cover"
                    />
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        className="btn-line"
                        disabled={uploadingCover}
                        onClick={() => coverInputRef.current?.click()}
                      >
                        {uploadingCover ? "Uploading…" : "Replace image"}
                      </button>
                      <button
                        type="button"
                        className="btn-line"
                        disabled={uploadingCover}
                        onClick={() =>
                          setEditing((prev) => (prev ? { ...prev, cover_url: null } : prev))
                        }
                      >
                        Remove image
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={uploadingCover}
                    onClick={() => coverInputRef.current?.click()}
                    className="flex w-full cursor-pointer flex-col items-center justify-center rounded-sm border border-dashed border-border bg-background px-6 py-8 text-center transition hover:border-steel disabled:opacity-60"
                  >
                    <span className="font-display text-sm font-semibold uppercase tracking-wider text-foreground">
                      {uploadingCover ? "Uploading image…" : "Upload cover image"}
                    </span>
                    <span className="mt-2 text-xs text-muted-foreground">
                      Click to browse or drag & drop · JPG, PNG, WebP, GIF, or AVIF up to 10 MB
                    </span>
                  </button>
                )}
              </div>
            </div>
            <label className="block">
              <span className="eyebrow">
                Article — blank line between paragraphs, start a line with "## " for a heading
              </span>
              <textarea
                rows={16}
                className={field}
                value={editing.content ?? ""}
                onChange={(e) => setEditing({ ...editing, content: e.target.value })}
              />
            </label>
            <div className="flex flex-wrap gap-3">
              <button className="btn-chrome" disabled={uploadingCover} onClick={() => save(true)}>
                Publish
              </button>
              <button className="btn-line" disabled={uploadingCover} onClick={() => save(false)}>
                Save as draft
              </button>
              <button
                className="btn-line"
                disabled={uploadingCover}
                onClick={() => setEditing(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-10">
            <button className="btn-chrome" onClick={() => setEditing({})}>
              New article
            </button>
            <ul className="mt-8 divide-y divide-border border-y border-border">
              {posts.data?.length === 0 && (
                <li className="py-6 text-muted-foreground">No articles yet.</li>
              )}
              {posts.data?.map((p) => (
                <li key={p.id} className="flex flex-wrap items-center justify-between gap-4 py-5">
                  <div className="flex items-center gap-4">
                    {p.cover_url ? (
                      <img
                        src={p.cover_url}
                        alt={`Cover image for ${p.title}`}
                        className="aspect-video w-24 shrink-0 rounded-sm border border-border object-cover"
                      />
                    ) : (
                      <div className="flex aspect-video w-24 shrink-0 items-center justify-center rounded-sm border border-border bg-muted text-[10px] uppercase tracking-wider text-muted-foreground">
                        No cover
                      </div>
                    )}
                    <div>
                      <p className="font-display text-lg font-semibold">{p.title}</p>
                      <p className="eyebrow mt-1">
                        {p.published ? "Published" : "Draft"} · /blog/{p.slug}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="btn-line" onClick={() => setEditing(p)}>
                      Edit
                    </button>
                    <button className="btn-line" onClick={() => remove(p.id)}>
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}

      {tab === "pricing" && <PricingAdmin />}

      {tab === "reviews" && <ReviewsAdmin />}

      {tab === "cover-art" && <CoverArtAdmin />}

      {tab === "inquiries" && (
        <ul className="mt-10 space-y-6">
          {inquiries.data?.length === 0 && (
            <li className="text-muted-foreground">No inquiries yet.</li>
          )}
          {inquiries.data?.map((q) => (
            <li key={q.id} className="border border-border p-6">
              <div className="flex flex-wrap justify-between gap-2">
                <p className="font-display text-lg font-semibold">
                  {q.name} ·{" "}
                  <a className="hover:text-steel" href={`mailto:${q.email}`}>
                    {q.email}
                  </a>
                </p>
                <p className="eyebrow">{new Date(q.created_at).toLocaleString()}</p>
              </div>
              <p className="eyebrow mt-2">
                {q.service}
                {q.project_name ? ` · ${q.project_name}` : ""}
                {q.deadline ? ` · due ${q.deadline}` : ""}
                {q.runtime ? ` · ${q.runtime}` : ""}
                {q.budget ? ` · budget ${q.budget}` : ""}
              </p>
              {q.estimate && typeof q.estimate === "object" && !Array.isArray(q.estimate) && (
                <div className="mt-3 rounded-sm border border-border bg-card p-3 text-sm">
                  <p className="font-semibold">
                    Estimate:{" "}
                    {typeof q.estimate["display_total"] === "string"
                      ? q.estimate["display_total"]
                      : "Quote on request"}
                    {q.currency ? ` · ${q.currency}` : ""}
                  </p>
                  {typeof q.estimate["selections"] === "string" && (
                    <p className="mt-1 text-muted-foreground">{q.estimate["selections"]}</p>
                  )}
                </div>
              )}
              <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                {[
                  ["Platform", q.platform],
                  ["Content type", q.content_type],
                  ["Final duration (minutes)", q.final_duration],
                  ["Raw footage (minutes)", q.raw_footage_duration],
                  ["Video count", q.video_count],
                  ["Arrangement", q.arrangement],
                ].map(([label, value]) =>
                  value ? (
                    <div key={label}>
                      <dt className="text-muted-foreground">{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ) : null,
                )}
              </dl>
              {q.profile_url && (
                <a
                  className="link-steel mt-3 block text-sm"
                  href={q.profile_url}
                  target="_blank"
                  rel="noreferrer"
                >
                  Channel / profile
                </a>
              )}
              <p className="mt-4 whitespace-pre-line">{q.description}</p>
              {q.music_link && (
                <a
                  href={q.music_link}
                  target="_blank"
                  rel="noreferrer"
                  className="link-steel mt-3 block text-sm"
                >
                  {q.music_link}
                </a>
              )}
              {q.references_text && (
                <p className="mt-2 text-sm text-muted-foreground">{q.references_text}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

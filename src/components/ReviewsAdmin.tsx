import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { saveTestimonials } from "@/lib/admin-settings.functions";
import { extractErrorMessage } from "@/lib/errors";
import {
  INITIAL_TESTIMONIALS,
  TESTIMONIALS_SETTINGS_KEY,
  parseTestimonialsSetting,
  testimonialInputSchema,
  type Testimonial,
} from "@/lib/testimonials";

const field =
  "mt-1 w-full rounded-sm border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-steel";

type ReviewDraft = {
  id: string | null;
  authorName: string;
  role: string;
  rating: number;
  quote: string;
  dateLabel: string;
  projectTitle: string;
  projectUrl: string;
  visible: boolean;
};

const EMPTY_DRAFT: ReviewDraft = {
  id: null,
  authorName: "",
  role: "",
  rating: 5,
  quote: "",
  dateLabel: "",
  projectTitle: "",
  projectUrl: "",
  visible: true,
};

function makeReviewId(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
  return `${base || "review"}-${crypto.randomUUID().slice(0, 6)}`;
}

export function ReviewsAdmin() {
  const qc = useQueryClient();
  const router = useRouter();

  const query = useQuery({
    queryKey: ["admin-reviews"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("pricing_settings")
        .select("value")
        .eq("key", TESTIMONIALS_SETTINGS_KEY)
        .maybeSingle();
      if (error) throw error;
      return {
        persisted: !!data?.value,
        reviews: data?.value ? parseTestimonialsSetting(data.value) : [...INITIAL_TESTIMONIALS],
      };
    },
  });

  const [draft, setDraft] = useState<ReviewDraft>(EMPTY_DRAFT);
  const [busy, setBusy] = useState(false);
  const runSaveTestimonials = useServerFn(saveTestimonials);

  const reviews = useMemo(() => query.data?.reviews ?? [...INITIAL_TESTIMONIALS], [query.data]);

  async function persistReviews(nextList: Testimonial[], successMessage: string) {
    setBusy(true);
    try {
      const normalized = nextList.map((item, idx) => ({ ...item, position: idx }));
      await runSaveTestimonials({
        data: {
          reviews: normalized,
        },
      });

      toast.success(successMessage);
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["admin-reviews"] }),
        qc.invalidateQueries({ queryKey: ["testimonials"] }),
      ]);
      await router.invalidate();
    } catch (error) {
      toast.error(extractErrorMessage(error, "Could not save reviews. Please try again."));
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = testimonialInputSchema.safeParse({
      ...(draft.id ? { id: draft.id } : {}),
      authorName: draft.authorName,
      role: draft.role,
      rating: draft.rating,
      quote: draft.quote,
      dateLabel: draft.dateLabel || undefined,
      projectTitle: draft.projectTitle || undefined,
      projectUrl: draft.projectUrl || undefined,
      visible: draft.visible,
    });

    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Please complete the review details.");
      return;
    }

    const v = parsed.data;
    const isEditing = !!draft.id;
    const targetId = draft.id ?? makeReviewId(v.authorName);

    const nextItem: Testimonial = {
      id: targetId,
      authorName: v.authorName,
      role: v.role,
      rating: v.rating,
      quote: v.quote,
      ...(v.dateLabel ? { dateLabel: v.dateLabel } : {}),
      ...(v.projectTitle ? { projectTitle: v.projectTitle } : {}),
      ...(v.projectUrl ? { projectUrl: v.projectUrl } : {}),
      visible: v.visible,
      position: isEditing
        ? (reviews.find((r) => r.id === targetId)?.position ?? reviews.length)
        : 0,
    };

    const nextList = isEditing
      ? reviews.map((r) => (r.id === targetId ? nextItem : r))
      : [nextItem, ...reviews];

    await persistReviews(
      nextList,
      isEditing ? `Updated review by ${v.authorName}` : `Added review by ${v.authorName}`,
    );
    setDraft(EMPTY_DRAFT);
  }

  function startEdit(review: Testimonial) {
    setDraft({
      id: review.id,
      authorName: review.authorName,
      role: review.role,
      rating: review.rating,
      quote: review.quote,
      dateLabel: review.dateLabel ?? "",
      projectTitle: review.projectTitle ?? "",
      projectUrl: review.projectUrl ?? "",
      visible: review.visible,
    });
  }

  async function moveReview(index: number, direction: -1 | 1) {
    const swapIndex = index + direction;
    if (swapIndex < 0 || swapIndex >= reviews.length) return;
    const copy = [...reviews];
    const current = copy[index];
    const target = copy[swapIndex];
    if (!current || !target) return;
    copy[index] = target;
    copy[swapIndex] = current;
    await persistReviews(copy, "Updated testimonial display order");
  }

  async function toggleVisibility(review: Testimonial) {
    const nextList = reviews.map((r) => (r.id === review.id ? { ...r, visible: !r.visible } : r));
    await persistReviews(
      nextList,
      review.visible
        ? `Hid review by ${review.authorName}`
        : `Published review by ${review.authorName}`,
    );
  }

  async function deleteReview(review: Testimonial) {
    if (!confirm(`Delete the review from ${review.authorName}?`)) return;
    const nextList = reviews.filter((r) => r.id !== review.id);
    await persistReviews(nextList, `Deleted review by ${review.authorName}`);
    if (draft.id === review.id) setDraft(EMPTY_DRAFT);
  }

  if (query.isPending) return <p className="mt-10 text-muted-foreground">Loading reviews…</p>;
  if (query.error)
    return <p className="mt-10 text-destructive">Could not load reviews: {query.error.message}</p>;

  return (
    <div className="mt-10 space-y-8">
      <section className="rounded-sm border border-steel/50 bg-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="eyebrow text-steel">
              {draft.id ? "Editing Existing Review" : "Add Client Review"}
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold uppercase">
              {draft.id ? `Update Review · ${draft.authorName}` : "Publish a New Testimonial"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Reviews saved here appear immediately inside the Homepage Client Testimonials
              carousel.
            </p>
          </div>
          {!query.data?.persisted && (
            <button
              type="button"
              disabled={busy}
              onClick={() => persistReviews(reviews, "Seeded initial 6 reviews to database")}
              className="btn-line"
            >
              Sync initial 6 reviews to DB
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-6 grid gap-5 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="eyebrow">Client Name *</span>
            <input
              type="text"
              required
              className={field}
              value={draft.authorName}
              onChange={(e) => setDraft({ ...draft, authorName: e.target.value })}
              placeholder="e.g. Gianfranco Pescetti"
            />
          </label>

          <label className="block text-sm">
            <span className="eyebrow">Role / Bio (optional)</span>
            <input
              type="text"
              className={field}
              value={draft.role}
              onChange={(e) => setDraft({ ...draft, role: e.target.value })}
              placeholder="e.g. Singer-Songwriter, Producer | Alt Pop"
            />
          </label>

          <div className="block text-sm">
            <span className="eyebrow">Star Rating *</span>
            <div className="mt-2 flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((num) => {
                const selected = num <= draft.rating;
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setDraft({ ...draft, rating: num })}
                    aria-label={`Set rating to ${num} star${num > 1 ? "s" : ""}`}
                    aria-pressed={draft.rating === num}
                    className="rounded-sm border border-border bg-background p-2 transition hover:border-steel"
                  >
                    <Star
                      className={`h-5 w-5 ${
                        selected ? "fill-steel text-steel" : "text-muted-foreground"
                      }`}
                    />
                  </button>
                );
              })}
              <span className="ml-2 font-mono text-xs text-muted-foreground">
                {draft.rating} / 5 stars
              </span>
            </div>
          </div>

          <label className="block text-sm">
            <span className="eyebrow">Date Label (optional)</span>
            <input
              type="text"
              className={field}
              value={draft.dateLabel}
              onChange={(e) => setDraft({ ...draft, dateLabel: e.target.value })}
              placeholder="e.g. November 3, 2026"
            />
          </label>

          <label className="block text-sm">
            <span className="eyebrow">Project Title (optional)</span>
            <input
              type="text"
              className={field}
              value={draft.projectTitle}
              onChange={(e) => setDraft({ ...draft, projectTitle: e.target.value })}
              placeholder="e.g. Blues Comes Callin' (Official Video)"
            />
          </label>

          <label className="block text-sm">
            <span className="eyebrow">Project Link (optional)</span>
            <input
              type="url"
              className={field}
              value={draft.projectUrl}
              onChange={(e) => setDraft({ ...draft, projectUrl: e.target.value })}
              placeholder="https://..."
            />
          </label>

          <label className="block text-sm sm:col-span-2">
            <span className="eyebrow">Review Text *</span>
            <textarea
              rows={4}
              required
              className={field}
              value={draft.quote}
              onChange={(e) => setDraft({ ...draft, quote: e.target.value })}
              placeholder="Paste or type the client's testimonial…"
            />
          </label>

          <label className="flex cursor-pointer items-center gap-3 text-sm sm:col-span-2">
            <input
              type="checkbox"
              className="h-4 w-4 accent-[var(--steel)]"
              checked={draft.visible}
              onChange={(e) => setDraft({ ...draft, visible: e.target.checked })}
            />
            Show publicly in Homepage carousel
          </label>

          <div className="flex flex-wrap gap-3 sm:col-span-2">
            <button type="submit" disabled={busy} className="btn-chrome">
              <Plus className="mr-1.5 h-4 w-4" />
              {busy ? "Saving…" : draft.id ? "Save review changes" : "Add review"}
            </button>
            {draft.id && (
              <button
                type="button"
                disabled={busy}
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
            <p className="eyebrow">Managed Testimonials</p>
            <h3 className="mt-1 font-display text-xl font-bold uppercase">
              Published & Draft Reviews ({reviews.length})
            </h3>
          </div>
        </div>

        <ul className="mt-6 space-y-4">
          {reviews.map((review, index) => (
            <li key={review.id} className="rounded-sm border border-border bg-background p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="font-display text-lg font-bold uppercase">{review.authorName}</p>
                    <div
                      className="flex items-center gap-0.5"
                      aria-label={`${review.rating} stars`}
                    >
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-3.5 w-3.5 ${
                            star <= review.rating ? "fill-steel text-steel" : "text-border"
                          }`}
                        />
                      ))}
                    </div>
                    <span
                      className={`font-mono text-[11px] uppercase tracking-wider ${
                        review.visible ? "text-steel" : "text-muted-foreground"
                      }`}
                    >
                      {review.visible ? "Visible" : "Hidden"}
                    </span>
                  </div>
                  {(review.role || review.dateLabel) && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {[review.role, review.dateLabel].filter(Boolean).join(" · ")}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={busy || index === 0}
                    onClick={() => moveReview(index, -1)}
                    aria-label={`Move ${review.authorName} up`}
                    className="btn-line px-2.5 py-1.5 text-xs disabled:opacity-40"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={busy || index === reviews.length - 1}
                    onClick={() => moveReview(index, 1)}
                    aria-label={`Move ${review.authorName} down`}
                    className="btn-line px-2.5 py-1.5 text-xs disabled:opacity-40"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => toggleVisibility(review)}
                    className="btn-line px-3 py-1.5 text-xs"
                    title={review.visible ? "Hide from homepage" : "Show on homepage"}
                  >
                    {review.visible ? (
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
                    onClick={() => startEdit(review)}
                    className="btn-line px-3 py-1.5 text-xs"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => deleteReview(review)}
                    aria-label={`Delete ${review.authorName}`}
                    className="btn-line px-2.5 py-1.5 text-xs text-destructive hover:border-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-foreground/85">“{review.quote}”</p>
              {review.projectTitle && (
                <p className="mt-2 font-mono text-xs text-steel">
                  Project: {review.projectTitle}
                  {review.projectUrl ? ` (${review.projectUrl})` : ""}
                </p>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

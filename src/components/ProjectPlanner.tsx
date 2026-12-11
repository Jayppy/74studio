import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useNavigate, Link } from "@tanstack/react-router";
import { ArrowRight, LoaderCircle, Sparkles } from "lucide-react";
import { Button } from "./ui/button";
import { recommendProject } from "@/lib/project-planner.functions";
import {
  enquiryBrief,
  projectBriefSchema,
  type ProjectBrief,
  type ProjectPlan,
} from "@/lib/project-planner";

const field =
  "mt-2 w-full rounded-md border border-input bg-background px-4 py-3 text-foreground outline-none focus:border-steel focus:ring-2 focus:ring-steel/30";

export function ProjectPlanner() {
  const recommend = useServerFn(recommendProject);
  const navigate = useNavigate();
  const [brief, setBrief] = useState<ProjectBrief>({ goals: "", deliverables: "", timeline: "" });
  const [result, setResult] = useState<{ brief: ProjectBrief; plan: ProjectPlan } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    const parsed = projectBriefSchema.safeParse(brief);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please complete your brief.");
      return;
    }
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const response = await recommend({ data: parsed.data });
      if (response.plan) setResult({ brief: parsed.data, plan: response.plan });
      else setError(response.error);
    } catch {
      setError(
        "Your recommendation couldn’t be completed. Your brief is still here; please try again or contact us.",
      );
    } finally {
      setBusy(false);
    }
  }

  function sendBrief() {
    if (!result) return;
    try {
      const id = crypto.randomUUID();
      sessionStorage.setItem(`studio-brief:${id}`, enquiryBrief(result.brief, result.plan));
      void navigate({
        to: "/contact",
        search: {
          service:
            result.plan.recommendations.length === 1
              ? (result.plan.recommendations[0]?.service ?? "Custom Project")
              : "Custom Project",
          brief_id: id,
        },
      });
    } catch {
      setError(
        "Couldn’t carry your brief across. Please copy your starting scope into the contact form.",
      );
    }
  }

  return (
    <section
      className="w-full overflow-x-clip border-y border-border bg-card"
      aria-labelledby="planner-title"
    >
      <div className="studio-frame py-16">
        <p className="eyebrow flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-steel" /> AI project planner
        </p>
        <h2 id="planner-title" className="mt-3 text-3xl font-bold uppercase md:text-5xl">
          <span className="text-chrome">Your brief. A clear starting point.</span>
        </h2>
        <div className="mt-8 grid gap-10 lg:grid-cols-2">
          <form onSubmit={submit} className="min-w-0 space-y-5">
            <fieldset disabled={busy} className="space-y-5">
              <label className="block font-display text-sm font-semibold">
                Project goals *
                <textarea
                  className={field}
                  rows={4}
                  value={brief.goals}
                  maxLength={1800}
                  onChange={(e) => setBrief({ ...brief, goals: e.target.value })}
                  placeholder="What are you launching, who is it for, and what should it achieve?"
                />
              </label>
              <label className="block font-display text-sm font-semibold">
                Deliverables *
                <textarea
                  className={field}
                  rows={3}
                  value={brief.deliverables}
                  maxLength={1200}
                  onChange={(e) => setBrief({ ...brief, deliverables: e.target.value })}
                  placeholder="Videos, artwork, formats, runtimes, and any assets you already have…"
                />
              </label>
              <label className="block font-display text-sm font-semibold">
                Timeline *
                <input
                  className={field}
                  value={brief.timeline}
                  maxLength={300}
                  onChange={(e) => setBrief({ ...brief, timeline: e.target.value })}
                  placeholder="Target release date or a flexible timeframe"
                />
              </label>
            </fieldset>
            <p className="text-xs text-muted-foreground">
              Your brief is sent to AI for recommendations. Please leave out confidential
              information.
            </p>
            <Button
              type="submit"
              disabled={busy}
              className="h-auto min-h-10 whitespace-normal px-5 py-3"
            >
              {busy ? <LoaderCircle className="motion-safe:animate-spin" /> : <Sparkles />}
              {busy ? "Preparing your starting scope…" : "Recommend my services"}
            </Button>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}{" "}
                <Link to="/contact" className="underline">
                  Contact the studio
                </Link>
              </p>
            )}
          </form>
          <div
            className="min-w-0 lg:border-l lg:border-border lg:pl-10"
            aria-live="polite"
            aria-busy={busy}
          >
            {busy ? (
              <p role="status" className="text-muted-foreground">
                Reviewing your goals, deliverables and timeline…
              </p>
            ) : result ? (
              <>
                <p className="eyebrow">Recommended starting scope</p>
                <p className="mt-3 text-foreground/90">{result.plan.summary}</p>
                <div className="mt-6 space-y-6">
                  {result.plan.recommendations.map((r, i) => (
                    <article key={`${r.service}-${i}`} className="border-t border-border pt-5">
                      <h3 className="font-display text-xl font-semibold">{r.service}</h3>
                      <p className="mt-2 text-sm text-muted-foreground">{r.reason}</p>
                      <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">
                        {r.scope.map((s, j) => (
                          <li key={j}>{s}</li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
                <h3 className="eyebrow mt-6">Timeline considerations</h3>
                <p className="mt-2 text-sm text-muted-foreground">{result.plan.timeline}</p>
                {result.plan.questions.length > 0 && (
                  <>
                    <h3 className="eyebrow mt-6">Details to confirm</h3>
                    <ul className="mt-2 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
                      {result.plan.questions.map((q, i) => (
                        <li key={i}>{q}</li>
                      ))}
                    </ul>
                  </>
                )}
                <p className="mt-6 text-xs text-muted-foreground">
                  AI-generated starting scope, not a quotation or confirmed booking. The studio
                  confirms feasibility, deliverables and price.
                </p>
                <Button onClick={sendBrief} className="mt-5 h-auto min-h-10 whitespace-normal py-3">
                  Discuss this scope <ArrowRight />
                </Button>
              </>
            ) : (
              <p className="text-muted-foreground">
                A thoughtful production starts with your goals.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

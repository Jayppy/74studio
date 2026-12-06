import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

const HIDDEN = ["/contact", "/auth", "/admin"];
const KEY = "studio-project-popup-seen";

/** Invites visitors to request a custom project; once per browser session, sooner on the homepage, never on contact/admin. */
export function ProjectPopup() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (HIDDEN.some((p) => path.startsWith(p))) return;
    try {
      if (sessionStorage.getItem(KEY)) return;
    } catch {
      return;
    }
    const id = setTimeout(
      () => {
        setOpen(true);
        try {
          sessionStorage.setItem(KEY, "1");
        } catch {
          /* optional */
        }
      },
      path === "/" ? 8000 : 20000,
    );
    return () => clearTimeout(id);
  }, [path]);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="festive-card max-w-md border-gold/40 p-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
          ✦ Custom projects
        </p>
        <DialogTitle className="font-display text-3xl font-bold uppercase leading-tight">
          <span className="text-gold-shine">Have a vision in mind?</span>
        </DialogTitle>
        <DialogDescription className="text-foreground/90">
          Tell us about your song, release or campaign and we'll shape a custom music video,
          animation or promo package around it, with a personal quote.
        </DialogDescription>
        <div className="mt-2 flex flex-wrap gap-3">
          <Link
            to="/contact"
            search={{ service: "Custom Project" }}
            className="btn-gold"
            onClick={() => setOpen(false)}
          >
            Request a custom project
          </Link>
          <button type="button" className="btn-line" onClick={() => setOpen(false)}>
            Maybe later
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

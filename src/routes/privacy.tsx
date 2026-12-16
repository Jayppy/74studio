import { createFileRoute, Link } from "@tanstack/react-router";
import { ClosingCta, PageHero } from "@/components/SiteChrome";
import { pageHead, SITE_URL, STUDIO_EMAIL } from "@/lib/site";

export const Route = createFileRoute("/privacy")({
  staticData: { sitemap: true },
  head: () =>
    pageHead(
      "Privacy Policy & Client Confidentiality | 74 Studio",
      "Learn how 74 Studio protects project briefs, unreleased audio masters, source footage, and opt-in The Visual Release Notes emails via Brevo.",
      "/privacy",
      "website",
      {
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "Privacy Policy & Client Confidentiality | 74 Studio",
          url: `${SITE_URL}/privacy`,
          isPartOf: { "@id": `${SITE_URL}/#website` },
          about: { "@id": `${SITE_URL}/#organization` },
          description:
            "74 Studio data stewardship policy covering inquiry forms, unreleased client assets, storage retention, and deletion rights.",
        },
      },
    ),
  component: PrivacyPolicyPage,
});

const PRIVACY_SECTIONS = [
  {
    number: "01",
    title: "Information You Share With Us",
    body: [
      "When you request a quotation or start a project, we collect only the contact details and creative specifications required to scope your production: your name or artist alias, email address, service selection, timeline targets, and optional project brief links.",
      "We do not sell client contact details, sell email lists, or display third-party behavioral advertising trackers across 74 STUDIO.",
    ],
  },
  {
    number: "02",
    title: "Confidentiality of Unreleased Masters & Raw Footage",
    body: [
      "Unreleased music files, vocal stems, cover art drafts, and raw camera footage shared for editing or animation are handled strictly for project production.",
      "Raw project assets are never re-distributed, used to train public datasets, or shared externally without explicit written permission after release.",
    ],
  },
  {
    number: "03",
    title: "Infrastructure & Preference Storage",
    body: [
      "Inquiry submissions, verified client reviews, and studio catalog records are stored on encrypted backend database infrastructure with role-restricted studio administration access.",
      "Your browser stores only lightweight local preferences—such as whether interactive studio audio feedback cues are enabled—plus temporary same-origin session drafts when using the project estimator.",
    ],
  },
  {
    number: "04",
    title: "Asset Retention, Access & Deletion Requests",
    body: [
      "Finished masters and project files are retained safely during active production and revision support. You may request permanent deletion of uploaded source assets or inquiry contact records at any time.",
    ],
  },
  {
    number: "05",
    title: "Newsletter & Email Marketing (The Visual Release Notes)",
    body: [
      "Subscription to The Visual Release Notes—our weekly creative dispatch sharing release visuals, production breakdowns, and studio updates—is strictly optional and opt-in. Submitting a project inquiry, quote calculator brief, or contact form never subscribes you automatically.",
      "When you choose to subscribe, we collect your email address along with optional role, signup source, and consent timestamp metadata. Newsletter delivery and list management are processed via Brevo under international cross-border data processing safeguards.",
      "Every email includes a one-click unsubscribe link. Subscriber records are retained only until you unsubscribe or request permanent access or erasure by emailing inquire@74-studio.com.",
    ],
  },
] as const;

function PrivacyPolicyPage() {
  return (
    <>
      <PageHero eyebrow="Legal · Privacy" title="Privacy Policy">
        How 74 STUDIO protects your personal contact details, creative project briefs, and
        unreleased studio assets.
      </PageHero>

      <section className="studio-frame py-20">
        <div className="mx-auto max-w-4xl divide-y divide-border border-y border-border">
          {PRIVACY_SECTIONS.map((section) => (
            <article key={section.number} className="py-10">
              <p className="eyebrow">Policy {section.number}</p>
              <h2 className="mt-2 font-display text-2xl font-bold uppercase text-foreground sm:text-3xl">
                {section.title}
              </h2>
              <div className="mt-4 space-y-4 text-base leading-relaxed text-muted-foreground">
                {section.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </article>
          ))}
        </div>

        <p className="mx-auto mt-10 max-w-4xl text-sm text-muted-foreground">
          To request file purge, NDA confirmation, or record updates, email{" "}
          <a href={`mailto:${STUDIO_EMAIL}`} className="link-steel font-semibold">
            {STUDIO_EMAIL}
          </a>
          . You can also read our{" "}
          <Link to="/terms" className="link-steel">
            Studio Terms & Turnaround SLAs
          </Link>
          .
        </p>
      </section>

      <ClosingCta
        title="Have questions before sharing unreleased stems?"
        cta="Contact the studio"
      />
    </>
  );
}

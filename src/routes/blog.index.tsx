import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { PageHero } from "@/components/SiteChrome";
import { listPublishedPosts } from "@/lib/blog.functions";
import { pageHead, SITE_URL } from "@/lib/site";

const postsQuery = queryOptions({ queryKey: ["posts"], queryFn: () => listPublishedPosts() });

export const Route = createFileRoute("/blog/")({
  staticData: { sitemap: true },
  head: () =>
    pageHead(
      "Blog: Video Editing & Music Visuals | 74 Studio",
      "Articles, production breakdowns and practical guides on video editing, music videos, animation and creative direction from 74 Studio.",
      "/blog",
      "website",
      {
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "Blog",
          name: "74 Studio Blog",
          url: `${SITE_URL}/blog`,
          isPartOf: { "@id": `${SITE_URL}/#website` },
          publisher: { "@id": `${SITE_URL}/#organization` },
          inLanguage: "en",
        },
      },
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(postsQuery),
  component: Blog,
});

function Blog() {
  const { data: posts } = useSuspenseQuery(postsQuery);
  return (
    <>
      <PageHero eyebrow="Journal" title="The blog">
        Process, ideas, and behind-the-scenes from the studio.
      </PageHero>
      <section className="studio-frame pb-28">
        {posts.length === 0 ? (
          <p className="border-t border-border pt-10 text-muted-foreground">
            No articles published yet. Check back soon.
          </p>
        ) : (
          <div className="divide-y divide-border border-y border-border">
            {posts.map((p) => (
              <Link
                key={p.id}
                to="/blog/$slug"
                params={{ slug: p.slug }}
                className="group grid gap-6 py-10 md:grid-cols-[320px_minmax(0,1fr)]"
              >
                {p.cover_url ? (
                  <img
                    src={p.cover_url}
                    alt={`Cover image for ${p.title}`}
                    loading="lazy"
                    decoding="async"
                    className="aspect-video w-full rounded-sm object-cover"
                  />
                ) : (
                  <div className="aspect-video w-full rounded-sm bg-muted" />
                )}
                <div className="min-w-0">
                  <p className="eyebrow">
                    {p.published_at
                      ? new Date(p.published_at).toLocaleDateString(undefined, {
                          dateStyle: "long",
                        })
                      : ""}
                  </p>
                  <h2 className="mt-3 text-3xl font-bold uppercase transition group-hover:text-steel">
                    {p.title}
                  </h2>
                  <p className="mt-3 text-muted-foreground">{p.excerpt}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getPublishedPost } from "@/lib/blog.functions";
import {
  absoluteAssetUrl,
  canonicalUrl,
  DEFAULT_SOCIAL_IMAGE,
  pageHead,
  SITE_URL,
} from "@/lib/site";

export const Route = createFileRoute("/blog/$slug")({
  staticData: { sitemap: true },
  loader: async ({ params }) => {
    const post = await getPublishedPost({ data: { slug: params.slug } });
    if (!post) throw notFound();
    return post;
  },
  head: ({ loaderData, params }) => {
    if (!loaderData)
      return { meta: [{ title: "Article | 74 Studio" }, { name: "robots", content: "noindex" }] };
    const path = `/blog/${params.slug}`;
    const cover = loaderData.cover_url?.startsWith("https://") ? loaderData.cover_url : null;
    const article = {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: loaderData.title,
      description: loaderData.excerpt || undefined,
      image: cover ?? absoluteAssetUrl(DEFAULT_SOCIAL_IMAGE),
      ...(loaderData.published_at ? { datePublished: loaderData.published_at } : {}),
      dateModified: loaderData.updated_at,
      inLanguage: "en",
      mainEntityOfPage: canonicalUrl(path),
      author: { "@id": `${SITE_URL}/#organization` },
      publisher: { "@id": `${SITE_URL}/#organization` },
    };
    const base = pageHead(
      `${loaderData.title} | 74 Studio`,
      loaderData.excerpt || `${loaderData.title}, an article from 74 Studio.`,
      path,
      "article",
      {
        image: cover ?? undefined,
        imageAlt: `Cover image for ${loaderData.title}`,
        jsonLd: article,
      },
    );
    const meta: Record<string, string>[] = [...base.meta];
    if (loaderData.published_at)
      meta.push({ property: "article:published_time", content: loaderData.published_at });
    return {
      meta,
      links: base.links,
      scripts: base.scripts,
    };
  },
  notFoundComponent: () => (
    <div className="mx-auto max-w-3xl px-5 py-32 text-center">
      <h1 className="text-4xl font-bold uppercase">Article not found</h1>
      <Link to="/blog" className="btn-line mt-8">
        Back to blog
      </Link>
    </div>
  ),
  component: Post,
});

function Post() {
  const p = Route.useLoaderData();
  return (
    <article className="mx-auto max-w-3xl px-5 py-20">
      <Link to="/blog" className="eyebrow hover:text-foreground">
        ← Blog
      </Link>
      <p className="mt-8 eyebrow">
        {p.published_at
          ? new Date(p.published_at).toLocaleDateString(undefined, { dateStyle: "long" })
          : ""}
      </p>
      <h1 className="mt-4 text-4xl font-bold uppercase leading-tight md:text-6xl">
        <span className="text-chrome">{p.title}</span>
      </h1>
      {p.excerpt && <p className="mt-6 text-xl text-muted-foreground">{p.excerpt}</p>}
      {p.cover_url && (
        <img
          src={p.cover_url}
          alt={`Cover image for ${p.title}`}
          decoding="async"
          className="mt-10 w-full rounded-sm"
        />
      )}
      <div className="mt-12 space-y-6 text-lg leading-relaxed">
        {p.content.split(/\n{2,}/).map((para, i) =>
          para.startsWith("## ") ? (
            <h2 key={i} className="pt-6 text-2xl font-bold uppercase">
              {para.slice(3)}
            </h2>
          ) : (
            <p key={i} className="whitespace-pre-line">
              {para}
            </p>
          ),
        )}
      </div>
    </article>
  );
}

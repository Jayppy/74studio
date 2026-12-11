import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getPublishedPost } from "@/lib/blog.functions";
import { buildTitle, dynamicBlogPostSeo } from "@/lib/seo";

export const Route = createFileRoute("/blog/$slug")({
  staticData: { sitemap: true },
  loader: async ({ params }) => {
    const post = await getPublishedPost({ data: { slug: params.slug } });
    if (!post) throw notFound();
    return post;
  },
  head: ({ loaderData, params }) => {
    if (!loaderData)
      return {
        meta: [
          { title: buildTitle("Article Not Found") },
          { name: "robots", content: "noindex, nofollow" },
        ],
      };
    return dynamicBlogPostSeo({
      slug: params.slug,
      title: loaderData.title,
      excerpt: loaderData.excerpt,
      cover_url: loaderData.cover_url,
      published_at: loaderData.published_at,
      updated_at: loaderData.updated_at,
    });
  },
  notFoundComponent: () => (
    <div className="studio-frame py-32 text-center">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-bold uppercase">Article not found</h1>
        <p className="mt-4 text-muted-foreground">
          This article may have been moved or removed. Browse all published posts or explore our
          services.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/blog" className="btn-chrome">
            Back to blog
          </Link>
          <Link to="/video-editing" className="btn-line">
            Video Editing
          </Link>
        </div>
      </div>
    </div>
  ),
  component: Post,
});

function Post() {
  const p = Route.useLoaderData();
  return (
    <article className="studio-frame py-20">
      <div className="max-w-3xl">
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
      </div>
    </article>
  );
}

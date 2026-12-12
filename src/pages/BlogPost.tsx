import { Link, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ChevronRight } from "lucide-react";
import { Seo } from "../components/Seo";
import { Markdown } from "../components/blog/Markdown";
import { FAQStructuredData } from "../components/FAQStructuredData";
import { ServiceFAQ } from "../components/service/ServiceFAQ";
import { RisksSection } from "../components/service/RisksSection";
import { ServiceCTA } from "../components/service/ServiceCTA";
import { getPost } from "../content/blog";
import { PRACTICE } from "../lib/practice";
import { NotFound } from "./NotFound";

export function formatPostDate(iso: string) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function BlogPost() {
  const { slug } = useParams();
  const post = getPost(slug);
  if (!post) return <NotFound />;

  const path = `/blog/${post.slug}`;
  const articleLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.date,
    mainEntityOfPage: `${PRACTICE.url}${path}`,
    author: { "@type": "Person", name: post.author.name, jobTitle: post.author.role },
    publisher: { "@type": "Dentist", name: PRACTICE.name, url: PRACTICE.url },
  };

  return (
    <>
      <Seo title={post.seoTitle} description={post.description} path={path} />
      <Helmet>
        <meta property="og:type" content="article" />
        <script type="application/ld+json">{JSON.stringify(articleLd)}</script>
      </Helmet>
      {post.faqs && <FAQStructuredData faqs={post.faqs} />}

      <section className="pt-32 lg:pt-40 pb-10 lg:pb-14 bg-secondary/30">
        <div className="max-w-3xl mx-auto px-6 lg:px-12">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground mb-10"
          >
            <Link to="/" className="hover:text-primary transition-colors">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to="/blog" className="hover:text-primary transition-colors">Blog</Link>
          </nav>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-bold text-foreground leading-[1.08] tracking-tight mb-8">
            {post.title}
          </h1>
          <div className="flex items-center gap-4">
            {post.author.photo && (
              <img
                src={post.author.photo}
                alt={post.author.name}
                width={64}
                height={64}
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover object-top shrink-0 ring-1 ring-border"
              />
            )}
            <p className="text-sm text-muted-foreground">
              By <span className="text-foreground font-medium">{post.author.name}</span>,{" "}
              {post.author.role} ({post.author.qualifications})
              <span aria-hidden="true"> · </span>
              <time dateTime={post.date}>{formatPostDate(post.date)}</time>
            </p>
          </div>
        </div>
      </section>

      <article className="py-14 lg:py-20 bg-background">
        <div
          className="max-w-3xl mx-auto px-6 lg:px-12 prose prose-lg prose-stone
                     prose-headings:font-heading prose-headings:text-foreground prose-headings:font-bold
                     prose-p:text-muted-foreground prose-p:font-light prose-p:leading-relaxed
                     prose-li:text-muted-foreground prose-li:font-light prose-li:leading-relaxed
                     prose-strong:text-foreground prose-strong:font-semibold
                     prose-a:text-primary prose-a:no-underline hover:prose-a:underline"
        >
          <Markdown source={post.body} />
        </div>
      </article>

      {post.faqs && post.faqs.length > 0 && (
        <ServiceFAQ title="Frequently asked questions" faqs={post.faqs} />
      )}
      {post.risks && <RisksSection content={post.risks} />}
      <ServiceCTA headline="Book online or call our Leichhardt team" />
    </>
  );
}

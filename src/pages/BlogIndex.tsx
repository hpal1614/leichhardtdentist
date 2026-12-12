import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Seo } from "../components/Seo";
import { PageHero } from "../components/layout/PageHero";
import { POSTS } from "../content/blog";
import { formatPostDate } from "./BlogPost";

export function BlogIndex() {
  return (
    <>
      <Seo
        title="Dental Blog — Leichhardt Dental Centre"
        description="Articles from Dr Nick Kulkarni and the Leichhardt Dental Centre team on gentle dental care, implants and looking after your oral health."
        path="/blog"
      />
      <PageHero
        eyebrow="Blog"
        title="From the chair."
        intro="Plain-English articles from our team on dental care in Leichhardt and the Inner West."
        crumbs={[{ label: "Home", to: "/" }, { label: "Blog" }]}
      />

      <section className="py-16 lg:py-24 bg-background">
        <div className="max-w-4xl mx-auto px-6 lg:px-12">
          <ul className="divide-y divide-foreground/10">
            {POSTS.map((post) => (
              <li key={post.slug} className="py-10 first:pt-0">
                <Link to={`/blog/${post.slug}`} className="group block">
                  <time
                    dateTime={post.date}
                    className="text-xs uppercase tracking-[0.2em] text-muted-foreground"
                  >
                    {formatPostDate(post.date)}
                  </time>
                  <h2 className="mt-3 text-2xl lg:text-3xl font-heading font-bold text-foreground leading-tight group-hover:text-primary transition-colors">
                    {post.title}
                  </h2>
                  <p className="mt-4 text-base lg:text-lg text-muted-foreground font-light leading-relaxed">
                    {post.excerpt}
                  </p>
                  <span className="mt-5 inline-flex items-center text-sm font-semibold uppercase tracking-[0.14em] text-primary">
                    Read article
                    <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

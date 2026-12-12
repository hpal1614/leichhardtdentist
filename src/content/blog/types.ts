export type BlogFAQ = { q: string; a: string };

/**
 * One blog post. To add a post: copy an existing file in ./posts/, change the
 * fields, then add one import line to ../index.ts. The sitemap, the /blog list
 * and prerendering all pick it up from there.
 */
export type BlogPost = {
  /** URL is /blog/<slug>. Lowercase words joined by hyphens. */
  slug: string;
  /** Headline shown on the page (the H1). */
  title: string;
  /** <title> tag. Keep it under ~60 characters. */
  seoTitle: string;
  /** Meta description. Keep it under ~155 characters. */
  description: string;
  /** Publish date, YYYY-MM-DD. */
  date: string;
  /** Must match the name + role used elsewhere on the site (AHPRA). */
  author: {
    name: string;
    role: string;
    qualifications: string;
    /** Optional headshot, imported from src/assets. Shown beside the byline. */
    photo?: string;
  };
  /** Short summary for the /blog list. */
  excerpt: string;
  /**
   * Post body in simple Markdown: "## " and "### " headings, "- " bullets,
   * blank lines between paragraphs, **bold** and [link text](/path).
   */
  body: string;
  /** Optional FAQs: rendered as an accordion and as FAQPage JSON-LD. */
  faqs?: BlogFAQ[];
  /** Optional "Risks & considerations" note, for posts that discuss a procedure. */
  risks?: string;
};

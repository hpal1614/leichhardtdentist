import type { BlogPost } from "./types";
import gentleDentist from "./posts/gentle-dentist-leichhardt-nervous-patients";

/**
 * Every published post, newest first. To publish a new post, add its import
 * above and put it at the top of this list.
 *
 * scripts/generate-sitemap.mjs reads the slugs from ./posts/*.ts, so keep the
 * `slug: "..."` line format.
 */
export const POSTS: BlogPost[] = [gentleDentist];

export function getPost(slug: string | undefined): BlogPost | undefined {
  return POSTS.find((p) => p.slug === slug);
}

export type { BlogPost } from "./types";

/**
 * The site's own video files, served from the Cloudflare R2 bucket
 * "leichhardtdentist" through its custom domain (media.leichhardtdentist.com).
 *
 * Each clip is encoded once, ahead of time, by scripts/migrate-videos-to-r2.sh
 * (H.264 MP4 capped at the width it is shown at, plus a JPG poster frame), so
 * the site no longer depends on Cloudinary's on-the-fly video transforms.
 * Images are still served from Cloudinary.
 *
 * Set VITE_MEDIA_BASE_URL (e.g. to the bucket's r2.dev URL) to point a preview
 * build at a different host without a code change.
 *
 * Files are uploaded with a one-year immutable cache header, so to replace a
 * clip, upload it under a NEW name (e.g. hero-main-v2.mp4) and change it here.
 */
export const MEDIA_BASE_URL = (
  import.meta.env.VITE_MEDIA_BASE_URL || "https://media.leichhardtdentist.com"
).replace(/\/+$/, "");

function video(name: string) {
  return {
    src: `${MEDIA_BASE_URL}/videos/${name}.mp4`,
    poster: `${MEDIA_BASE_URL}/videos/${name}.jpg`,
  };
}

// Keys match the file names written by scripts/migrate-videos-to-r2.sh.
export const VIDEOS = {
  heroMain: video("hero-main"), // homepage hero, trimmed to the 37 s loop, no audio
  clinicAmbient: video("clinic-ambient"), // homepage "A calm, considered space", no audio
  storyOfTransformation: video("story-of-transformation"),
  allOn4Case: video("all-on-4-case"),
  sameDaySmileStory: video("same-day-smile-story"),
  drNickExplainer: video("dr-nick-explainer"), // All-on-4 page
  sameDayCrownHero: video("same-day-crown-hero"),
  sameDaySmileHero: video("same-day-smile-hero"), // veneers page (soundtrack is /audio/...)
  zoomExploreAd: video("zoom-explore-ad"),
} as const;

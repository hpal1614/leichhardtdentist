#!/usr/bin/env bash
#
# Moves the website's videos from Cloudinary to the Cloudflare R2 bucket that
# src/lib/media.ts points at. Run it once, from the project root, on your Mac:
#
#   npx wrangler login                       # once, opens the browser
#   bash scripts/migrate-videos-to-r2.sh
#
# What it does, for each clip the site uses:
#   1. Downloads it from Cloudinary already sized for where it's shown
#      (H.264 MP4, width capped, hero trimmed to its 37 s loop, muted clips
#      without an audio track) plus a JPG poster frame.
#   2. If ffmpeg is installed, moves the MP4 index to the front ("faststart")
#      so playback can begin before the whole file arrives. Lossless.
#   3. Uploads both files to R2 with the right Content-Type and a one-year
#      cache header.
#
# Options (environment variables):
#   R2_BUCKET=name     bucket to upload to        (default: leichhardtdentist)
#   SKIP_UPLOAD=1      download only, upload nothing
#   OUT_DIR=path       where downloads are kept   (default: r2-media/videos)
#
# Nothing is deleted from Cloudinary. The downloads in r2-media/ are gitignored.

set -euo pipefail

BUCKET="${R2_BUCKET:-leichhardtdentist}"
OUT="${OUT_DIR:-r2-media/videos}"
CLD="https://res.cloudinary.com/dzydzte9h/video/upload"
CACHE="public, max-age=31536000, immutable"

# name | Cloudinary source path | max width | poster at second | extra transform
CLIPS=(
  "hero-main|dental-website/home/hero/hero-main.mp4|1600|2|eo_37,ac_none"
  "clinic-ambient|dental-website/home/hero/ambient.mov|1280|0|ac_none"
  "story-of-transformation|dental-website/home/case-studies/story-of-transformation.mp4|900|24|"
  "all-on-4-case|dental-website/home/case-studies/all-on-4-case.mp4|900|18|"
  "same-day-smile-story|dental-website/home/case-studies/same-day-smile-story.mp4|900|4|"
  "dr-nick-explainer|dental-website/all-on-4/before-and-after/dr-nick-explainer.mp4|1280|0|"
  "same-day-crown-hero|dental-website/single-visit-crowns/cerec-same-day/same-day-crown-hero.mp4|1280|0|"
  "same-day-smile-hero|dental-website/same-day-smile/cerec-crowns-veneers/same-day-smile-hero.mp4|1280|0|"
  "zoom-explore-ad|dental-website/same-day-smile/zoom/explore-ad.mp4|1280|3|"
)

# Cloudinary answers 423 while it is still preparing a large video; wait and retry.
fetch() {
  local url="$1" dest="$2" code
  for _ in $(seq 1 30); do
    code=$(curl -sS -L -o "$dest" -w '%{http_code}' "$url")
    if [ "$code" = "200" ]; then return 0; fi
    if [ "$code" != "423" ]; then
      echo "  ✗ HTTP $code for $url" >&2
      return 1
    fi
    echo "  … Cloudinary is still preparing this one, trying again in 20s"
    sleep 20
  done
  echo "  ✗ gave up waiting for $url" >&2
  return 1
}

put() {
  local file="$1" key="$2" type="$3"
  npx --yes wrangler@4 r2 object put "$BUCKET/$key" \
    --file "$file" --content-type "$type" --cache-control "$CACHE" --remote
}

size() { printf '%.1f MB' "$(echo "$(wc -c < "$1") / 1048576" | bc -l)"; }

mkdir -p "$OUT"
HAVE_FFMPEG=0
command -v ffmpeg >/dev/null 2>&1 && HAVE_FFMPEG=1

for row in "${CLIPS[@]}"; do
  IFS='|' read -r name src width second extra <<<"$row"
  base="${src%.*}"
  transform="q_auto:good,vc_h264,w_${width},c_limit${extra:+,$extra}"
  mp4="$OUT/$name.mp4"
  jpg="$OUT/$name.jpg"

  echo "→ $name"
  fetch "$CLD/$transform/$base.mp4" "$mp4"
  fetch "$CLD/so_${second},w_${width},c_limit,q_auto:good/$base.jpg" "$jpg"

  if [ "$HAVE_FFMPEG" = "1" ]; then
    ffmpeg -loglevel error -y -i "$mp4" -c copy -movflags +faststart "$mp4.tmp.mp4"
    mv "$mp4.tmp.mp4" "$mp4"
  fi
  echo "  video $(size "$mp4"), poster $(size "$jpg")"

  if [ "${SKIP_UPLOAD:-0}" != "1" ]; then
    put "$mp4" "videos/$name.mp4" "video/mp4"
    put "$jpg" "videos/$name.jpg" "image/jpeg"
  fi
done

echo
echo "Done. Files are in $OUT."
[ "${SKIP_UPLOAD:-0}" = "1" ] || echo "Uploaded to the R2 bucket \"$BUCKET\" under videos/."
[ "$HAVE_FFMPEG" = "1" ] || echo "Tip: ffmpeg wasn't found, so the faststart step was skipped (brew install ffmpeg)."

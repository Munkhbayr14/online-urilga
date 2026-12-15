import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Prerendered pages are served from the Worker's static assets; nothing here revalidates.
export default {
  ...defineCloudflareConfig({
    incrementalCache: staticAssetsIncrementalCache,
  }),
  // `npm run build` is the OpenNext build (what Cloudflare's Git builds run before
  // `wrangler deploy`), so the plain Next build it wraps has its own script.
  buildCommand: "npm run build:next",
};

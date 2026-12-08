import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Prerendered pages are served from the Worker's static assets; nothing here revalidates.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
});

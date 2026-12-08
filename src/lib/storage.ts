/**
 * Where the host's work lives in this browser.
 *
 * `orders` lists every invitation published from here. A draft is keyed by the
 * invitation's slug, or by the category while it is still a new, unpublished one.
 */
export const ORDERS_KEY = "online-urilga:orders:v2";
export const CONTENT_KEY = "online-urilga:content:v1";
const OLD_ORDERS_KEY = "online-urilga:orders:v1";

/**
 * v1 kept one order per category, sharing the category's draft. Give each such
 * order its own draft so a new invitation can't overwrite it. Runs on import,
 * before any store has read the data.
 */
function migrate() {
  try {
    const { localStorage } = window;
    const old = localStorage.getItem(OLD_ORDERS_KEY);
    if (!old || localStorage.getItem(ORDERS_KEY)) return;
    const content = JSON.parse(localStorage.getItem(CONTENT_KEY) ?? "{}") as Record<string, unknown>;
    const orders: Record<string, unknown>[] = [];
    const active: Record<string, string> = {};
    for (const [categoryId, order] of Object.entries(JSON.parse(old) as Record<string, { slug?: unknown }>)) {
      if (typeof order?.slug !== "string") continue;
      orders.push({ ...order, categoryId });
      active[categoryId] = order.slug;
      if (content[categoryId]) {
        content[order.slug] = content[categoryId];
        delete content[categoryId];
      }
    }
    localStorage.setItem(CONTENT_KEY, JSON.stringify(content));
    localStorage.setItem(ORDERS_KEY, JSON.stringify({ orders, active }));
    localStorage.removeItem(OLD_ORDERS_KEY);
  } catch {
    // Unreadable storage: leave it untouched.
  }
}

if (typeof window !== "undefined") migrate();

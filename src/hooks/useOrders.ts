"use client";

import { useCallback, useSyncExternalStore } from "react";
import { isRecord } from "@/lib/content";
import { ORDERS_KEY } from "@/lib/storage";
import type { CategoryId } from "@/types/invitation";
import type { OrderResponse, OrderStatus } from "@/types/order";

/**
 * Every invitation published from this device. For each category at most one is
 * "active": the one the editor and checkout are working on; none means a new
 * invitation. The edit token is the only key to a published invitation, so it
 * never leaves this device except to our own API.
 */
export interface LocalOrder {
  slug: string;
  editToken: string;
  categoryId: CategoryId;
  templateId: string;
  status: OrderStatus;
  amount: number;
  path: string;
  photoCount: number;
  coverUrl?: string;
  title?: string;
  /** Read-only key for the host's answers link. */
  viewKey?: string;
}

interface Store {
  orders: LocalOrder[];
  active: Partial<Record<CategoryId, string>>;
}

const EMPTY: Store = { orders: [], active: {} };

let cache: Store | null = null;
const listeners = new Set<() => void>();

function load(): Store {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(ORDERS_KEY) ?? "null");
    if (!isRecord(parsed) || !Array.isArray(parsed.orders)) return EMPTY;
    return { orders: parsed.orders as LocalOrder[], active: isRecord(parsed.active) ? (parsed.active as Store["active"]) : {} };
  } catch {
    return EMPTY;
  }
}

function getSnapshot(): Store {
  cache ??= load();
  return cache;
}

const getServerSnapshot = () => EMPTY;

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== ORDERS_KEY) return;
    cache = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function save(next: Store) {
  cache = next;
  try {
    window.localStorage.setItem(ORDERS_KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked: the order still works for this visit.
  }
  for (const listener of listeners) listener();
}

/** Work on an existing invitation, or on a new one (`undefined`). */
export function setActiveOrder(categoryId: CategoryId, slug: string | undefined) {
  const { orders, active } = getSnapshot();
  save({ orders, active: { ...active, [categoryId]: slug } });
}

export function useLocalOrder(categoryId: CategoryId) {
  const store = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const order = store.orders.find((o) => o.slug === store.active[categoryId]);

  /** Store the server's answer; the token comes only with the first one. */
  const remember = useCallback(
    (response: OrderResponse, templateId: string) => {
      const current = getSnapshot();
      const known = current.orders.find((o) => o.slug === response.slug);
      const editToken = response.editToken ?? known?.editToken;
      if (!editToken) return;
      const next: LocalOrder = {
        slug: response.slug,
        editToken,
        categoryId,
        templateId,
        status: response.status,
        amount: response.amount,
        path: response.path,
        photoCount: response.photoCount,
        coverUrl: response.coverUrl,
        title: response.title,
        viewKey: response.viewKey,
      };
      save({
        orders: known ? current.orders.map((o) => (o.slug === next.slug ? next : o)) : [...current.orders, next],
        // A late answer about another invitation must not switch the host away from this one.
        active: known ? current.active : { ...current.active, [categoryId]: next.slug },
      });
    },
    [categoryId],
  );

  /** Forget an order the server no longer knows. */
  const forget = useCallback(
    (slug: string) => {
      const current = getSnapshot();
      const active = { ...current.active };
      if (active[categoryId] === slug) delete active[categoryId];
      save({ orders: current.orders.filter((o) => o.slug !== slug), active });
    },
    [categoryId],
  );

  return { order, remember, forget };
}

/** Every invitation this device holds the key to, newest first. */
export function useAllOrders() {
  const { orders } = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return orders;
}

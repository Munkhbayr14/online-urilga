"use client";

import { useCallback, useSyncExternalStore } from "react";
import { isRecord } from "@/lib/content";
import type { CategoryId } from "@/types/invitation";
import type { OrderResponse, OrderStatus } from "@/types/order";

/**
 * The host's invitation orders on this device, one per event category (the
 * text is per category too). The edit token is the only key to a published
 * invitation, so it never leaves this device except to our own API.
 */
export interface LocalOrder {
  slug: string;
  editToken: string;
  templateId: string;
  status: OrderStatus;
  amount: number;
  path: string;
  photoCount: number;
}

type Orders = Partial<Record<CategoryId, LocalOrder>>;

const STORAGE_KEY = "online-urilga:orders:v1";
const EMPTY: Orders = {};

let cache: Orders | null = null;
const listeners = new Set<() => void>();

function load(): Orders {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null");
    return isRecord(parsed) ? (parsed as Orders) : EMPTY;
  } catch {
    return EMPTY;
  }
}

function getSnapshot(): Orders {
  cache ??= load();
  return cache;
}

const getServerSnapshot = () => EMPTY;

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    cache = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function save(next: Orders) {
  cache = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked: the order still works for this visit.
  }
  for (const listener of listeners) listener();
}

export function useLocalOrder(categoryId: CategoryId) {
  const orders = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const order = orders[categoryId];

  /** Store the server's answer; the token comes only with the first one. */
  const remember = useCallback(
    (response: OrderResponse, templateId: string) => {
      const current = getSnapshot();
      const editToken = response.editToken ?? current[categoryId]?.editToken;
      if (!editToken) return;
      save({
        ...current,
        [categoryId]: {
          slug: response.slug,
          editToken,
          templateId,
          status: response.status,
          amount: response.amount,
          path: response.path,
          photoCount: response.photoCount,
        },
      });
    },
    [categoryId],
  );

  /** Forget an order the server no longer knows. */
  const forget = useCallback(() => {
    const next = { ...getSnapshot() };
    delete next[categoryId];
    save(next);
  }, [categoryId]);

  return { order: order && isRecord(order) ? order : undefined, remember, forget };
}

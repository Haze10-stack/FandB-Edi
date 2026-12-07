"use client";

import { useSyncExternalStore } from "react";

export type SessionProfile = {
  name?: string | null;
  role?: string | null;
  [key: string]: unknown;
};

type CachedSession = {
  accessToken: string;
  profile: SessionProfile;
};

let cachedSession: CachedSession | null = null;
const listeners = new Set<() => void>();

function notifySessionChange(): void {
  listeners.forEach((listener) => listener());
}

function subscribeToSession(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSessionSnapshot(): SessionProfile | null {
  return cachedSession?.profile ?? null;
}

export function useSessionProfile(): SessionProfile | null {
  return useSyncExternalStore(subscribeToSession, getSessionSnapshot, () => null);
}

export function getCachedProfile(accessToken: string | null): SessionProfile | null {
  if (!accessToken || cachedSession?.accessToken !== accessToken) return null;
  return cachedSession.profile;
}

export function cacheSessionProfile(accessToken: string, profile: SessionProfile): void {
  cachedSession = { accessToken, profile };
  notifySessionChange();
}

export function clearSessionCache(): void {
  cachedSession = null;
  notifySessionChange();
}

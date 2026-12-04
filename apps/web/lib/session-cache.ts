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

export function getCachedProfile(accessToken: string | null): SessionProfile | null {
  if (!accessToken || cachedSession?.accessToken !== accessToken) return null;
  return cachedSession.profile;
}

export function cacheSessionProfile(accessToken: string, profile: SessionProfile): void {
  cachedSession = { accessToken, profile };
}

export function clearSessionCache(): void {
  cachedSession = null;
}

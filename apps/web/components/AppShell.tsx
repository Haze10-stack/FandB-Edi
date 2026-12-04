"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { api, getApiErrorStatus, getErrorMessage } from "../lib/api";
import { cacheSessionProfile, clearSessionCache, getCachedProfile, type SessionProfile } from "../lib/session-cache";

const links: Array<[string, string]> = [
  ["/dashboard", "Dashboard"],
  ["/outlets", "Outlets"],
  ["/audits", "Audits"],
  ["/observations", "Observations"],
  ["/actions", "Corrective actions"],
  ["/users", "Users"],
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<SessionProfile | null>(() => {
    if (typeof window === "undefined") return null;
    return getCachedProfile(localStorage.getItem("fb_access_token"));
  });
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  const verifySession = useCallback(async () => {
    setCheckingSession(true);
    setSessionError(null);
    const accessToken = localStorage.getItem("fb_access_token");
    try {
      const profile = await api("/auth/me");
      if (accessToken && localStorage.getItem("fb_access_token") === accessToken) {
        cacheSessionProfile(accessToken, profile);
        setUser(profile);
      }
    } catch (error) {
      const message = getErrorMessage(error);
      if (getApiErrorStatus(error) === 401) {
        setSessionError(
          `The API rejected this session (401: ${message}). Check the user's active Prisma profile and the API JWT signing key.`,
        );
      } else {
        setSessionError(`Unable to verify your session with the API: ${message}`);
      }
    } finally {
      setCheckingSession(false);
    }
  }, []);

  useEffect(() => {
    if (!localStorage.getItem("fb_access_token")) {
      router.replace("/login");
      return;
    }
    void verifySession();
  }, [router, verifySession]);

  async function logout() {
    clearSessionCache();
    localStorage.removeItem("fb_access_token");
    router.replace("/login");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">F&amp;B <span>Cost Controller</span></div>
        <nav>
          {links.map(([href, label]) => (
            <Link key={href} href={href} className={pathname.startsWith(href) ? "active" : ""}>
              {label}
            </Link>
          ))}
        </nav>
      </aside>
      <main>
        <header className="topbar">
          <div>
            <strong>{user?.name ?? "Loading..."}</strong>
            <small>{user?.role?.replaceAll("_", " ")}</small>
          </div>
          <button className="button secondary" onClick={logout}>Logout</button>
        </header>
        <div className="content">
          {sessionError && (
            <section className="alert error session-error" role="alert">
              <strong>API session verification failed</strong>
              <p>{sessionError}</p>
              <button className="button secondary" onClick={verifySession} disabled={checkingSession}>
                {checkingSession ? "Checking..." : "Retry"}
              </button>
            </section>
          )}
          {children}
        </div>
      </main>
    </div>
  );
}

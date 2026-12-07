"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { api, getApiErrorStatus, getErrorMessage } from "../lib/api";
import { cacheSessionProfile, clearSessionCache, getCachedProfile, type SessionProfile } from "../lib/session-cache";

const linksByRole: Record<string, Array<[string, string]>> = {
  SUPER_ADMIN: [
    ["/dashboard", "Dashboard"],
    ["/outlets", "Outlets"],
    ["/users", "Users"],
    ["/audits", "Audits"],
    ["/observations", "Observations"],
    ["/actions", "Corrective actions"],
  ],
  AUDITOR: [
    ["/dashboard", "Dashboard"],
    ["/audits", "My Audits"],
    ["/observations", "Observations"],
    ["/actions", "Corrective actions"],
  ],
  RESTAURANT_MANAGER: [
    ["/dashboard", "Dashboard"],
    ["/outlets", "My Outlet"],
    ["/audits", "Audits"],
    ["/actions", "Corrective actions"],
  ],
  CLIENT_VIEWER: [
    ["/dashboard", "Dashboard"],
    ["/audits", "Audits"],
  ],
};

function canAccessPath(pathname: string, role: string): boolean {
  const section = pathname.split("/")[1] ?? "";
  const allowedSections: Record<string, string[]> = {
    SUPER_ADMIN: ["dashboard", "outlets", "users", "audits", "observations", "actions"],
    AUDITOR: ["dashboard", "audits", "observations", "actions"],
    RESTAURANT_MANAGER: ["dashboard", "outlets", "audits", "actions"],
    CLIENT_VIEWER: ["dashboard", "audits"],
  };
  return allowedSections[role]?.includes(section) ?? false;
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<SessionProfile | null>(() => {
    if (typeof window === "undefined") return null;
    return getCachedProfile(localStorage.getItem("fb_access_token"));
  });
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const pageAllowed = user?.role ? canAccessPath(pathname, user.role) : false;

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

  useEffect(() => {
    if (!checkingSession && user && !pageAllowed) {
      router.replace("/dashboard");
    }
  }, [checkingSession, pageAllowed, router, user]);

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
          {(user?.role ? linksByRole[user.role] ?? [] : []).map(([href, label]) => (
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
          {checkingSession ? (
            <div className="empty" role="status">Verifying your access...</div>
          ) : pageAllowed ? children : null}
        </div>
      </main>
    </div>
  );
}

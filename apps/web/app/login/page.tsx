"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { supabase } from "../../lib/supabase";
import { api, getApiErrorStatus, getErrorMessage } from "../../lib/api";
import { cacheSessionProfile } from "../../lib/session-cache";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (!supabase) throw new Error("Supabase configuration is missing");
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data.session) throw error ?? new Error("Login failed");
      const accessToken = data.session.access_token;
      localStorage.setItem("fb_access_token", accessToken);
      try {
        cacheSessionProfile(accessToken, await api("/auth/me"));
      } catch (verificationError) {
        const status = getApiErrorStatus(verificationError);
        const message = getErrorMessage(verificationError);
        const detail = status
          ? `API profile verification failed (HTTP ${status}): ${message}.`
          : `Could not contact the API to verify your profile: ${message}.`;
        setError(
          status === 401
            ? `Supabase sign-in succeeded, but the API rejected the session. Confirm the Supabase user UUID has a matching active Prisma user and the API JWT signing key is correct. ${detail}`
            : `Supabase sign-in succeeded, but the API profile check failed. ${detail}`,
        );
        return;
      }
      router.replace("/dashboard");
    } catch (error: any) {
      setError(error.message ?? "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
  <div className="login-page">
    <div className="login-background">
      <img src="/r.png" alt="Restaurant operations" />
    </div>

    <form className="login-card" onSubmit={submit}>
      <div className="brand login-brand">
        F&amp;B <span>Cost Controller</span>
      </div>
      <h1>Sign in</h1>
      {error && <div className="alert error">{error}</div>}

      <label>
        Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </label>

      <label>
        Password
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </label>

      <button className="button primary" disabled={loading}>
        {loading ? "Signing in..." : "Sign in"}
        <span className="button-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M7 17 17 7M8 7h9v9" />
          </svg>
        </span>
      </button>
    </form>
  </div>
);
}

"use client";

import { FormEvent, useEffect, useState } from "react";
import AppShell from "../../components/AppShell";
import { api } from "../../lib/api";
import { useSessionProfile } from "../../lib/session-cache";

export default function OutletsPage() {
  const role = useSessionProfile()?.role;
  const [outlets, setOutlets] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [error, setError] = useState("");
  async function load() { try { setOutlets(await api("/outlets")); } catch (e: any) { setError(e.message); } }
  useEffect(() => { load(); }, []);
  async function submit(e: FormEvent) { e.preventDefault(); try { await api("/outlets", { method: "POST", body: JSON.stringify({ name, city }) }); setName(""); setCity(""); await load(); } catch (e: any) { setError(e.message); } }
  return <AppShell><div className="page-heading"><div><p>Locations</p><h1>Outlets</h1></div></div>
    {error && <div className="alert error">{error}</div>}
    {(role === "SUPER_ADMIN" || role === "AUDITOR") && <form className="inline-form panel" onSubmit={submit}><label>Outlet name<input value={name} onChange={(e) => setName(e.target.value)} required /></label><label>City<input value={city} onChange={(e) => setCity(e.target.value)} /></label><button className="button primary">Create outlet<span className="button-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9" /></svg></span></button></form>}
    <section className="panel"><table><thead><tr><th>Name</th><th>City</th><th>Brand</th><th>Audits</th><th>Status</th></tr></thead><tbody>{outlets.map((outlet) => <tr key={outlet.id}><td><a href={`/outlets/${outlet.id}`}>{outlet.name}</a></td><td>{outlet.city || "-"}</td><td>{outlet.brand?.name}</td><td>{outlet._count?.audits ?? 0}</td><td><span className={`badge ${outlet.isActive ? "pass" : "fail"}`}>{outlet.isActive ? "Active" : "Inactive"}</span></td></tr>)}</tbody></table>{outlets.length === 0 && <div className="empty">No outlets yet.</div>}</section>
  </AppShell>;
}

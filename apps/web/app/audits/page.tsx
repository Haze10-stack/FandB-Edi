"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import AppShell from "../../components/AppShell";
import { api, getErrorMessage } from "../../lib/api";
import { useSessionProfile } from "../../lib/session-cache";

export default function AuditsPage() {
  const role = useSessionProfile()?.role;
  const [audits, setAudits] = useState<any[]>([]);
  const [outlets, setOutlets] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [outletsLoading, setOutletsLoading] = useState(true);
  const [outletsError, setOutletsError] = useState("");
  const [form, setForm] = useState({ outletId: "", assignedToId: "", title: "", type: "FULL", frequency: "AD_HOC", scheduledDate: "" });
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setOutletsLoading(true);
    const [auditsResult, outletsResult, usersResult] = await Promise.allSettled([
      api("/audits"),
      api("/outlets"),
      role === "SUPER_ADMIN" ? api("/users") : Promise.resolve([]),
    ]);

    const errors: string[] = [];
    if (auditsResult.status === "fulfilled") setAudits(auditsResult.value);
    else errors.push(`Audits: ${getErrorMessage(auditsResult.reason)}`);

    if (outletsResult.status === "fulfilled") {
      setOutlets(outletsResult.value);
      setOutletsError("");
    } else {
      setOutlets([]);
      const message = getErrorMessage(outletsResult.reason);
      setOutletsError(message);
      errors.push(`Outlets: ${message}`);
    }

    if (usersResult.status === "fulfilled") setUsers(usersResult.value);
    else errors.push(`Users: ${getErrorMessage(usersResult.reason)}`);

    setError(errors.join(" "));
    setOutletsLoading(false);
  }, [role]);
  useEffect(() => { void load(); }, [load]);
  async function submit(e: FormEvent) { e.preventDefault(); try { await api("/audits", { method: "POST", body: JSON.stringify({ ...form, assignedToId: form.assignedToId || undefined }) }); await load(); setForm({ outletId: "", assignedToId: "", title: "", type: "FULL", frequency: "AD_HOC", scheduledDate: "" }); } catch (e: any) { setError(e.message); } }
  return <AppShell><div className="page-heading"><div><p>Operational reviews</p><h1>Audits</h1></div></div>
    {error && <div className="alert error">{error}</div>}
    {(role === "SUPER_ADMIN" || role === "AUDITOR") && <form className="panel form-grid" onSubmit={submit}>
      <label>Title<input value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} required /></label>
      <label>Outlet<select value={form.outletId} onChange={(e) => setForm({...form, outletId: e.target.value})} required disabled={outletsLoading || outlets.length === 0}><option value="">{outletsLoading ? "Loading outlets..." : outletsError ? "Unable to load outlets" : outlets.length === 0 ? "No outlets available" : "Select outlet"}</option>{outlets.map((x) => <option value={x.id} key={x.id}>{x.name}</option>)}</select>{!outletsLoading && outlets.length === 0 && !outletsError && <span>No outlets yet. <a href="/outlets">Create an outlet</a> first.</span>}</label>
      <label>Assigned auditor<select value={form.assignedToId} onChange={(e) => setForm({...form, assignedToId: e.target.value})}><option value="">Unassigned</option>{users.filter((x) => x.role === "AUDITOR").map((x) => <option value={x.id} key={x.id}>{x.name}</option>)}</select></label>
      <label>Type<select value={form.type} onChange={(e) => setForm({...form, type: e.target.value})}><option>HYGIENE</option><option>STOCK</option><option>BILLING</option><option>FULL</option></select></label>
      <label>Frequency<select value={form.frequency} onChange={(e) => setForm({...form, frequency: e.target.value})}><option>DAILY</option><option>WEEKLY</option><option>MONTHLY</option><option>AD_HOC</option></select></label>
      <label>Scheduled date<input type="datetime-local" value={form.scheduledDate} onChange={(e) => setForm({...form, scheduledDate: e.target.value})} /></label>
      <button className="button primary" disabled={outletsLoading || outlets.length === 0}>Create audit<span className="button-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9" /></svg></span></button>
    </form>}
    <section className="panel"><table><thead><tr><th>Audit</th><th>Outlet</th><th>Assigned</th><th>Status</th><th>Date</th></tr></thead><tbody>{audits.map((audit) => <tr key={audit.id}><td><a href={`/audits/${audit.id}`}>{audit.title}</a></td><td>{audit.outlet?.name}</td><td>{audit.assignedTo?.name ?? "-"}</td><td><span className={`badge status-${audit.status.toLowerCase()}`}>{audit.status}</span></td><td>{audit.scheduledDate ? new Date(audit.scheduledDate).toLocaleDateString() : "-"}</td></tr>)}</tbody></table>{audits.length === 0 && <div className="empty">No audits yet.</div>}</section>
  </AppShell>;
}

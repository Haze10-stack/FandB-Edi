"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import AppShell from "../../../components/AppShell";
import { api } from "../../../lib/api";
import { useSessionProfile } from "../../../lib/session-cache";

export default function AuditDetailPage() {
  const { id } = useParams<{ id: string }>();
  const role = useSessionProfile()?.role;
  const canEditAudit = role === "SUPER_ADMIN" || role === "AUDITOR";
  const [audit, setAudit] = useState<any>(null);
  const [error, setError] = useState("");
  const canCreateObservation = role === "SUPER_ADMIN" || (role === "AUDITOR" && audit?.status === "IN_PROGRESS");
  async function load() { try { setAudit(await api(`/audits/${id}`)); } catch (e: any) { setError(e.message); } }
  useEffect(() => { if (id) load(); }, [id]);
  async function transition(status: string) { try { await api(`/audits/${id}/transition`, { method: "POST", body: JSON.stringify({ status }) }); await load(); } catch (e: any) { setError(e.message); } }
  async function checklist(item: any, status: string) { try { await api(`/audits/${id}/checklist/${item.id}`, { method: "PATCH", body: JSON.stringify({ status }) }); await load(); } catch (e: any) { setError(e.message); } }
  async function addObservation(title: string, description: string, severity: string) { try { await api("/observations", { method: "POST", body: JSON.stringify({ auditId: id, title, description, severity }) }); await load(); } catch (e: any) { setError(e.message); } }

  return <AppShell><div className="page-heading"><div><p>{audit?.outlet?.name}</p><h1>{audit?.title ?? "Audit"}</h1></div>{audit && <span className={`badge status-${audit.status.toLowerCase()}`}>{audit.status}</span>}</div>
    {error && <div className="alert error">{error}</div>}
    {!audit && !error && <div className="empty">Loading audit...</div>}
    {audit && <>
      <div className="metric-grid">
        <div className="metric"><span>Score</span><strong>{audit.score.percent == null ? "N/A" : `${audit.score.percent}%`}</strong></div>
        <div className="metric"><span>Total</span><strong>{audit.score.total}</strong></div>
        <div className="metric"><span>Passed</span><strong>{audit.score.passed}</strong></div>
        <div className="metric"><span>Failed</span><strong>{audit.score.failed}</strong></div>
        <div className="metric"><span>N/A</span><strong>{audit.score.na}</strong></div>
        <div className="metric"><span>Pending</span><strong>{audit.score.pending}</strong></div>
      </div>
      {canEditAudit && <div className="button-row">
        {audit.status === "DRAFT" && <button className="button primary" onClick={() => transition("SCHEDULED")}>Schedule<span className="button-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9" /></svg></span></button>}
        {audit.status === "SCHEDULED" && <button className="button primary" onClick={() => transition("IN_PROGRESS")}>Start audit<span className="button-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9" /></svg></span></button>}
        {audit.status === "IN_PROGRESS" && <button className="button primary" onClick={() => transition("SUBMITTED")}>Submit audit<span className="button-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9" /></svg></span></button>}
        {audit.status === "SUBMITTED" && <button className="button primary" onClick={() => transition("REVIEWED")}>Review audit<span className="button-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9" /></svg></span></button>}
        {audit.status === "REVIEWED" && role === "SUPER_ADMIN" && <button className="button primary" onClick={() => transition("CLOSED")}>Close audit<span className="button-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9" /></svg></span></button>}
        {audit.status === "REVIEWED" && role === "AUDITOR" && <span className="empty">Reviewed audit is awaiting Super Admin closure.</span>}
      </div>}
      <section className="panel"><h2>Checklist</h2>{audit.checklistItems.map((item: any) => <div className="checklist-row" key={item.id}><div><strong>{item.category}</strong><p>{item.question}</p></div><div className="status-buttons">{canEditAudit ? ["PASS","FAIL","NA","PENDING"].map((status) => <button key={status} className={`mini status-choice-${status.toLowerCase()} ${item.status === status ? "selected" : ""}`} onClick={() => checklist(item, status)}>{status}</button>) : <span className={`badge status-${item.status.toLowerCase()}`}>{item.status}</span>}</div></div>)}</section>
      <section className="panel"><h2>Observations</h2>
        {audit.observations.map((observation: any) => <div className="observation" key={observation.id}><div><strong>{observation.title}</strong><span className={`badge severity-${observation.severity.toLowerCase()}`}>{observation.severity}</span></div><p>{observation.description}</p></div>)}
        {audit.observations.length === 0 && <div className="empty">No observations.</div>}
        {canCreateObservation && <ObservationForm onSubmit={addObservation} />}
      </section>
    </>}
  </AppShell>;
}

function ObservationForm({ onSubmit }: { onSubmit: (title: string, description: string, severity: string) => Promise<void> }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState("MEDIUM");
  return <form className="observation-form" onSubmit={(e) => { e.preventDefault(); onSubmit(title, description, severity).then(() => { setTitle(""); setDescription(""); }); }}>
    <input placeholder="Observation title" value={title} onChange={(e) => setTitle(e.target.value)} required />
    <textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} required />
    <select value={severity} onChange={(e) => setSeverity(e.target.value)}><option>LOW</option><option>MEDIUM</option><option>HIGH</option><option>CRITICAL</option></select>
    <button className="button primary">Add observation<span className="button-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9" /></svg></span></button>
  </form>;
}

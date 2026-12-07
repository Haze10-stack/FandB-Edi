"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import AppShell from "../../../components/AppShell";
import { api } from "../../../lib/api";
import { useSessionProfile } from "../../../lib/session-cache";

export default function OutletDetailPage() {
  const { id } = useParams<{ id: string }>();
  const role = useSessionProfile()?.role;
  const [outlet, setOutlet] = useState<any>(null);
  const [error, setError] = useState("");
  useEffect(() => { if (id) api(`/outlets/${id}`).then(setOutlet).catch((e) => setError(e.message)); }, [id]);
  async function toggle() { try { await api(`/outlets/${id}`, { method:"PATCH", body:JSON.stringify({ name:outlet.name, isActive:!outlet.isActive }) }); setOutlet({...outlet,isActive:!outlet.isActive}); } catch(e:any) { setError(e.message); } }
  return <AppShell><div className="page-heading"><div><p>Outlet details</p><h1>{outlet?.name ?? "Loading..."}</h1></div>{outlet && (role === "SUPER_ADMIN" || role === "AUDITOR") && <button className="button secondary" onClick={toggle}>{outlet.isActive ? "Deactivate" : "Activate"}</button>}</div>{error && <div className="alert error">{error}</div>}
    {outlet && <><div className="metric-grid"><div className="metric"><span>City</span><strong>{outlet.city || "-"}</strong></div><div className="metric"><span>Audits</span><strong>{outlet.audits.length}</strong></div><div className="metric"><span>Assigned users</span><strong>{outlet.userAssignments.length}</strong></div></div><section className="panel"><h2>Assigned users</h2>{outlet.userAssignments.map((x:any) => <div className="simple-row" key={x.userId}><strong>{x.user.name}</strong><span>{x.user.role}</span></div>)}</section><section className="panel"><h2>Recent audits</h2><table><thead><tr><th>Title</th><th>Status</th><th>Date</th></tr></thead><tbody>{outlet.audits.map((audit:any)=><tr key={audit.id}><td><a href={`/audits/${audit.id}`}>{audit.title}</a></td><td>{audit.status}</td><td>{new Date(audit.createdAt).toLocaleDateString()}</td></tr>)}</tbody></table></section></>}
  </AppShell>;
}

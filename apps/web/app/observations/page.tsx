"use client";

import { useEffect, useState } from "react";
import AppShell from "../../components/AppShell";
import { api } from "../../lib/api";

export default function ObservationsPage() {
  const [items,setItems]=useState<any[]>([]);
  const [error,setError]=useState("");
  useEffect(()=>{api("/observations").then(setItems).catch((e)=>setError(e.message));},[]);
  return <AppShell><div className="page-heading"><div><p>Audit findings</p><h1>Observations</h1></div></div>{error&&<div className="alert error">{error}</div>}<section className="panel"><table><thead><tr><th>Title</th><th>Audit</th><th>Severity</th><th>Actions</th></tr></thead><tbody>{items.map((x)=><tr key={x.id}><td>{x.title}</td><td><a href={`/audits/${x.auditId}`}>{x.audit?.outlet?.name}</a></td><td><span className={`badge severity-${x.severity.toLowerCase()}`}>{x.severity}</span></td><td>{x.correctiveActions.length}</td></tr>)}</tbody></table>{items.length===0&&<div className="empty">No observations.</div>}</section></AppShell>;
}

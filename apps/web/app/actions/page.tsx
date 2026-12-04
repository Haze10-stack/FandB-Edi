"use client";

import { useEffect, useState } from "react";
import AppShell from "../../components/AppShell";
import { api } from "../../lib/api";

export default function ActionsPage() {
  const [items,setItems]=useState<any[]>([]);
  const [error,setError]=useState("");
  async function load(){try{setItems(await api("/corrective-actions"));}catch(e:any){setError(e.message);}}
  useEffect(()=>{load();},[]);
  async function resolve(id:string){try{await api(`/corrective-actions/${id}`,{method:"PATCH",body:JSON.stringify({status:"RESOLVED",resolvedNote:"Resolved via F&B Cost Controller"})});await load();}catch(e:any){setError(e.message);}}
  return <AppShell><div className="page-heading"><div><p>Follow-up work</p><h1>Corrective actions</h1></div></div>{error&&<div className="alert error">{error}</div>}<section className="panel"><table><thead><tr><th>Description</th><th>Observation</th><th>Assignee</th><th>Due</th><th>Status</th><th></th></tr></thead><tbody>{items.map((x)=><tr key={x.id}><td>{x.description}</td><td>{x.observation.title}</td><td>{x.assignedTo?.name||"-"}</td><td>{x.dueDate?new Date(x.dueDate).toLocaleDateString(): "-"}</td><td><span className={`badge status-${x.status.toLowerCase()}`}>{x.status}</span></td><td>{x.status!=="RESOLVED"&&<button className="mini selected" onClick={()=>resolve(x.id)}>Resolve</button>}</td></tr>)}</tbody></table>{items.length===0&&<div className="empty">No corrective actions.</div>}</section></AppShell>;
}

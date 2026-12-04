"use client";

import { FormEvent, useEffect, useState } from "react";
import AppShell from "../../components/AppShell";
import { api } from "../../lib/api";

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [outlets, setOutlets] = useState<any[]>([]);
  const [form, setForm] = useState({ email: "", password: "", name: "", role: "RESTAURANT_MANAGER", outletIds: [] as string[] });
  const [error, setError] = useState("");
  async function load() { try { setUsers(await api("/users")); setOutlets(await api("/outlets")); } catch (e: any) { setError(e.message); } }
  useEffect(() => { load(); }, []);
  async function submit(e: FormEvent) { e.preventDefault(); try { await api("/users", { method: "POST", body: JSON.stringify(form) }); setForm({ email: "", password: "", name: "", role: "RESTAURANT_MANAGER", outletIds: [] }); await load(); } catch (e: any) { setError(e.message); } }
  return <AppShell><div className="page-heading"><div><p>Access and assignments</p><h1>Users</h1></div></div>
    {error && <div className="alert error">{error}</div>}
    <form className="panel form-grid" onSubmit={submit}><label>Name<input value={form.name} onChange={(e) => setForm({...form,name:e.target.value})} required /></label><label>Email<input type="email" value={form.email} onChange={(e) => setForm({...form,email:e.target.value})} required /></label><label>Temporary password<input type="password" value={form.password} onChange={(e) => setForm({...form,password:e.target.value})} required /></label><label>Role<select value={form.role} onChange={(e) => setForm({...form,role:e.target.value})}><option>SUPER_ADMIN</option><option>AUDITOR</option><option>RESTAURANT_MANAGER</option><option>CLIENT_VIEWER</option></select></label><label>Outlets<select multiple value={form.outletIds} onChange={(e) => setForm({...form,outletIds:Array.from(e.target.selectedOptions, (x) => x.value)})}>{outlets.map((x) => <option value={x.id} key={x.id}>{x.name}</option>)}</select></label><button className="button primary">Create user<span className="button-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9" /></svg></span></button></form>
    <section className="panel"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Outlets</th><th>Status</th></tr></thead><tbody>{users.map((user) => <tr key={user.id}><td>{user.name}</td><td>{user.email}</td><td>{user.role}</td><td>{user.outletAssignments?.map((x:any) => x.outlet.name).join(", ") || "-"}</td><td><span className={`badge ${user.isActive ? "pass":"fail"}`}>{user.isActive ? "Active":"Inactive"}</span></td></tr>)}</tbody></table></section>
  </AppShell>;
}

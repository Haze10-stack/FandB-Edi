"use client";

import { useEffect, useState } from "react";
import { gsap } from "gsap";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import AppShell from "../../components/AppShell";
import { api } from "../../lib/api";

const statusColors: Record<string, string> = {
  CLOSED: "var(--pass-ink)",
  REVIEWED: "var(--review-ink)",
  IN_PROGRESS: "var(--info-ink)",
  SUBMITTED: "var(--info-ink)",
  SCHEDULED: "var(--warn-ink)",
  OVERDUE: "var(--warn-ink)",
  DRAFT: "var(--muted)",
};

const severityColors: Record<string, string> = {
  LOW: "var(--pass-ink)",
  MEDIUM: "var(--warn-ink)",
  HIGH: "var(--high-ink)",
  CRITICAL: "var(--fail-ink)",
};

const softEase = (progress: number) => 1 - Math.pow(1 - progress, 3);

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");
  useEffect(() => { api("/dashboard").then(setData).catch((e) => setError(e.message)); }, []);
  const totals = data?.totals;

  useEffect(() => {
    if (
      !totals ||
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) return;

    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        revealObserver.unobserve(entry.target);
        gsap.fromTo(
          entry.target,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.55, ease: softEase, clearProps: "transform" },
        );
      });
    }, { threshold: 0.12 });

    document.querySelectorAll("[data-dashboard-reveal]").forEach((element) => revealObserver.observe(element));
    return () => revealObserver.disconnect();
  }, [totals]);

  return (
    <AppShell>
      <div className="page-heading"><div><p>Operations overview</p><h1>Dashboard</h1></div></div>
      {error && <div className="alert error">{error}</div>}
      {!data && !error && <div className="empty">Loading dashboard...</div>}
      {totals && (
        <>
          <div className="metric-grid">
            {[
              ["Total outlets", totals.outlets],
              ["Total audits", totals.audits],
              ["Completed", totals.completedAudits],
              ["Pending / active", totals.pendingAudits],
              ["Average score", totals.averageAuditScore == null ? "N/A" : `${totals.averageAuditScore}%`],
              ["Failed items", totals.failedChecklistItems],
              ["Critical observations", totals.criticalObservations],
              ["Open actions", totals.openCorrectiveActions],
            ].map(([label, value]) => <div className="metric dashboard-metric" data-dashboard-reveal key={String(label)}><span>{label}</span><strong>{value}</strong></div>)}
          </div>
          <div className="chart-grid">
            <section className="panel dashboard-chart" data-dashboard-reveal>
              <h2>Audit status</h2>
              <div className="chart">
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={data.statusBreakdown} dataKey="count" nameKey="status" outerRadius={90} stroke="none">
                      {data.statusBreakdown.map((item: any) => <Cell key={item.status} fill={statusColors[item.status] ?? "var(--accent)"} />)}
                    </Pie>
                    <Tooltip contentStyle={{ border: 0, borderRadius: 14, background: "var(--surface-raised)", boxShadow: "var(--shadow-soft)" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </section>
            <section className="panel dashboard-chart" data-dashboard-reveal>
              <h2>Severity breakdown</h2>
              <div className="chart">
                <ResponsiveContainer>
                  <BarChart data={data.severityBreakdown}>
                    <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 5" vertical={false} />
                    <XAxis dataKey="severity" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={{ border: 0, borderRadius: 14, background: "var(--surface-raised)", boxShadow: "var(--shadow-soft)" }} />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                      {data.severityBreakdown.map((item: any) => <Cell key={item.severity} fill={severityColors[item.severity] ?? "var(--accent)"} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>
          <section className="panel dashboard-audits" data-dashboard-reveal>
            <h2>Recent audits</h2>
            <table><thead><tr><th>Audit</th><th>Outlet</th><th>Status</th><th>Created</th></tr></thead>
              <tbody>{data.recentAudits.map((audit: any) => <tr key={audit.id}><td>{audit.title}</td><td>{audit.outlet?.name}</td><td><span className={`badge status-${audit.status.toLowerCase()}`}>{audit.status}</span></td><td>{new Date(audit.createdAt).toLocaleDateString()}</td></tr>)}</tbody>
            </table>
          </section>
        </>
      )}
    </AppShell>
  );
}

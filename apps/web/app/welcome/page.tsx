"use client";

import Link from "next/link";
import { gsap } from "gsap";
import Lenis from "lenis";
import { useEffect, useRef, useState } from "react";

const revealEase = (progress: number) => 1 - Math.pow(1 - progress, 3);

export default function WelcomePage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      anchors: true,
      autoRaf: true,
      duration: 1.05,
      easing: revealEase,
    });

    return () => lenis.destroy();
  }, []);

  useEffect(() => {
    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) return;

    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        revealObserver.unobserve(entry.target);
        gsap.fromTo(
          entry.target,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.65, ease: revealEase, clearProps: "transform" },
        );
      });
    }, { threshold: 0.12 });

    document.querySelectorAll("[data-landing-reveal]").forEach((element) => revealObserver.observe(element));
    return () => revealObserver.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    firstLinkRef.current?.focus();
    const handleMenuKeys = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMenuOpen(false);
        requestAnimationFrame(() => menuButtonRef.current?.focus());
        return;
      }

      if (event.key !== "Tab") return;
      const focusable = menuRef.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
      if (!focusable?.length) return;

      const first = focusable.item(0);
      const last = focusable.item(focusable.length - 1);
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleMenuKeys);
    return () => document.removeEventListener("keydown", handleMenuKeys);
  }, [menuOpen]);

  function closeMenu() {
    const restoreFocus = menuOpen && window.matchMedia("(max-width: 767px)").matches;
    setMenuOpen(false);
    if (restoreFocus) requestAnimationFrame(() => menuButtonRef.current?.focus());
  }

  return (
    <main className="landing" id="top">
      <header className="landing-nav-wrap">
        <nav className={`landing-nav${menuOpen ? " is-open" : ""}`} aria-label="Main navigation" ref={menuRef}>
          <Link className="landing-brand" href="/welcome" onClick={closeMenu} aria-label="F&B Cost Controller home">
            <span className="landing-brand-mark">F&amp;B</span>
            <span className="landing-brand-name">Cost Controller</span>
          </Link>
          <button
            ref={menuButtonRef}
            className="landing-menu-toggle"
            type="button"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            aria-controls="landing-nav-links"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
          </button>
          <div className="landing-nav-links" id="landing-nav-links">
            <a href="#features" ref={firstLinkRef} onClick={closeMenu}>Platform</a>
            <a href="#how-it-works" onClick={closeMenu}>How it works</a>
            <Link href="/login" onClick={closeMenu}>Sign in</Link>
          </div>
        </nav>
      </header>

      <section className="landing-hero">
        <div className="landing-container landing-hero-grid">
          <div className="landing-hero-copy" data-landing-reveal>
            <span className="landing-eyebrow"><span className="landing-eyebrow-dot" /> F&amp;B operations, made consistent</span>
            <h1>Control food costs with <em>consistent outlet audits.</em></h1>
            <p>
              Give restaurant teams one clear way to run checklists, record observations,
              and follow corrective actions across every outlet.
            </p>
            <div className="landing-hero-actions">
              <Link className="landing-cta landing-cta-primary" href="/login">
                Sign in to your workspace
                <span className="landing-cta-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9" /></svg>
                </span>
              </Link>
              <a className="landing-cta landing-cta-secondary" href="#features">Explore the platform</a>
            </div>
            <span className="landing-hero-note">For restaurant organizations managing multiple outlets.</span>
          </div>

          <div className="landing-hero-visual" data-landing-reveal>
            <div className="landing-bezel landing-preview-shell">
              <div className="landing-bezel-core landing-preview">
                <div className="landing-preview-top">
                  <span className="landing-window-dots" aria-hidden="true"><i /><i /><i /></span>
                  <span className="landing-preview-label">Illustrative interface</span>
                </div>
                <div className="landing-preview-heading">
                  <div>
                    <span className="landing-preview-kicker">AUDIT CHECKLIST</span>
                    <h2>Outlet standards</h2>
                  </div>
                  <span className="badge status-in-progress">In progress</span>
                </div>
                <div className="landing-preview-check">
                  <span className="landing-check-mark" aria-hidden="true">
                    <svg viewBox="0 0 20 20"><path d="m4 10 4 4 8-8" /></svg>
                  </span>
                  <span><strong>Food handling</strong><small>Checklist item</small></span>
                  <span className="badge pass">Pass</span>
                </div>
                <div className="landing-preview-check">
                  <span className="landing-check-mark is-pending" aria-hidden="true" />
                  <span><strong>Storage temperatures</strong><small>Checklist item</small></span>
                  <span className="badge status-open">Review</span>
                </div>
                <div className="landing-preview-foot">
                  <span>Observation tracking</span>
                  <span className="landing-preview-line" aria-hidden="true" />
                </div>
              </div>
            </div>
            <span className="landing-visual-caption">A repeatable process, from checklist to follow-up.</span>
          </div>
        </div>
        <a className="landing-scroll-cue" href="#features"><span /> Scroll to explore</a>
      </section>

      <section className="landing-section landing-features" id="features">
        <div className="landing-container">
          <div className="landing-section-heading" data-landing-reveal>
            <span className="landing-eyebrow">One connected operating rhythm</span>
            <h2>From the outlet floor to the organization view.</h2>
            <p>Keep the routine work visible, assigned, and easy to review.</p>
          </div>

          <div className="landing-bento">
            <article className="landing-feature landing-feature-audits landing-bezel" data-landing-reveal>
              <div className="landing-bezel-core">
                <div className="landing-feature-copy">
                  <span className="landing-feature-label">AUDITS &amp; CHECKLISTS</span>
                  <h3>Make every audit consistent.</h3>
                  <p>Use a repeatable checklist flow to capture pass, fail, and not-applicable results.</p>
                </div>
                <div className="landing-mini-checklist" aria-label="Illustrative checklist interface">
                  <div className="landing-mini-head"><span>Checklist</span><span className="badge status-scheduled">Ready</span></div>
                  <div className="landing-mini-row"><span>Service standards</span><span className="landing-mini-status">Review</span></div>
                  <div className="landing-mini-row"><span>Food safety</span><span className="landing-mini-status">Review</span></div>
                  <div className="landing-mini-row"><span>Stock handling</span><span className="landing-mini-status">Review</span></div>
                </div>
              </div>
            </article>

            <article className="landing-feature landing-feature-outlets landing-bezel" data-landing-reveal>
              <div className="landing-bezel-core">
                <div className="landing-feature-copy">
                  <span className="landing-feature-label">MULTI-OUTLET OVERSIGHT</span>
                  <h3>Keep the whole operation in view.</h3>
                  <p>Organize work from tenant to outlet to audit, with access scoped to the right teams.</p>
                </div>
                <div className="landing-hierarchy" aria-label="Organization, outlet, and audit hierarchy">
                  <span>Organization</span><i aria-hidden="true" />
                  <span>Outlet</span><i aria-hidden="true" />
                  <span>Audit</span>
                </div>
              </div>
            </article>

            <article className="landing-feature landing-feature-actions landing-bezel" data-landing-reveal>
              <div className="landing-bezel-core">
                <div className="landing-feature-copy">
                  <span className="landing-feature-label">CORRECTIVE ACTIONS</span>
                  <h3>Carry findings through to follow-up.</h3>
                  <p>Connect observations to an owner, a due date, and a resolution.</p>
                </div>
                <div className="landing-action-preview" aria-label="Illustrative corrective action interface">
                  <div>                  <span className="landing-action-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9" /></svg></span><span><strong>Observation</strong><small>Assigned action</small></span></div>
                  <span className="badge status-open">Open</span>
                </div>
                <div className="landing-action-meta"><span>Assignee <b>—</b></span><span>Due date <b>—</b></span></div>
              </div>
            </article>

            <article className="landing-feature landing-feature-dashboard landing-bezel" data-landing-reveal>
              <div className="landing-bezel-core">
                <div className="landing-feature-copy">
                  <span className="landing-feature-label">DASHBOARD ANALYTICS</span>
                  <h3>Review performance without chasing spreadsheets.</h3>
                  <p>Bring audit status, scores, observations, and open actions into one operational view.</p>
                </div>
                <div className="landing-chart-placeholder">
                  <span className="landing-preview-label">TODO: show a live dashboard preview</span>
                  <div className="landing-chart-grid" aria-hidden="true"><i /><i /><i /></div>
                  <span className="landing-chart-caption">Audit and outlet data</span>
                </div>
              </div>
            </article>

            <article className="landing-feature landing-feature-tenants landing-bezel" data-landing-reveal>
              <div className="landing-bezel-core landing-tenant-feature">
                <div className="landing-feature-copy">
                  <span className="landing-feature-label">MULTI-TENANT ORGANIZATIONS</span>
                  <h3>Give each organization its own clear scope.</h3>
                  <p>Keep tenant, outlet, user, and audit relationships organized in one platform.</p>
                </div>
                <div className="landing-tenant-map" aria-label="Illustrative tenant structure">
                  <div className="landing-tenant-root"><span className="landing-tenant-mark">F&amp;B</span><span>Organization scope</span></div>
                  <div className="landing-tenant-branches"><span>Outlet access</span><span>Team assignments</span><span>Audit records</span></div>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="landing-section landing-how" id="how-it-works">
        <div className="landing-container">
          <div className="landing-section-heading landing-section-heading-centered" data-landing-reveal>
            <span className="landing-eyebrow">How it works</span>
            <h2>A straightforward cycle for every outlet.</h2>
          </div>
          <div className="landing-steps">
            <article className="landing-step landing-bezel" data-landing-reveal>
              <div className="landing-bezel-core">
                <span className="landing-step-index">01</span>
                <h3>Set up your scope</h3>
                <p>Organize the tenant, outlets, and team access already used by your operation.</p>
              </div>
            </article>
            <article className="landing-step landing-bezel" data-landing-reveal>
              <div className="landing-bezel-core">
                <span className="landing-step-index">02</span>
                <h3>Run the audit</h3>
                <p>Work through the checklist, record observations, and submit the audit for review.</p>
              </div>
            </article>
            <article className="landing-step landing-bezel" data-landing-reveal>
              <div className="landing-bezel-core">
                <span className="landing-step-index">03</span>
                <h3>Follow through</h3>
                <p>Assign corrective actions and review progress from the shared dashboard.</p>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="landing-cta-section">
        <div className="landing-container">
          <div className="landing-cta-panel landing-bezel" data-landing-reveal>
            <div className="landing-bezel-core">
              <span className="landing-eyebrow">Bring your operation into focus</span>
              <h2>Make outlet audits part of a consistent routine.</h2>
              <p>Sign in to review your organization’s audits, outlets, and follow-up work.</p>
              <Link className="landing-cta landing-cta-primary" href="/login">
                Go to sign in
                <span className="landing-cta-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9" /></svg>
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="landing-container landing-footer-inner">
          <Link className="landing-brand" href="/welcome">
            <span className="landing-brand-mark">F&amp;B</span>
            <span className="landing-brand-name">Cost Controller</span>
          </Link>
          <span>Restaurant audits and operations, in one place.</span>
          <Link href="/login">Sign in</Link>
        </div>
      </footer>
    </main>
  );
}

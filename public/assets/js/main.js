/* ============================================================
   TOROBORN — shared behavior
   ============================================================ */
(() => {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const page = document.body.dataset.page || "";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));

  /* ---------- toasts ---------- */
  const toastBox = (() => {
    const d = document.createElement("div");
    d.className = "toasts";
    d.setAttribute("aria-live", "polite");
    document.body.appendChild(d);
    return d;
  })();
  window.toast = (title, msg = "", type = "ok", ms = 4200) => {
    const t = document.createElement("div");
    t.className = `toast ${type}`;
    t.innerHTML = `<div><b>${esc(title)}</b>${msg ? `<small>${esc(msg)}</small>` : ""}</div>`;
    toastBox.appendChild(t);
    setTimeout(() => { t.classList.add("out"); setTimeout(() => t.remove(), 380); }, ms);
  };

  /* ---------- nav ---------- */
  const nav = $(".nav");
  const onScrollNav = () => nav && nav.classList.toggle("scrolled", scrollY > 10);
  addEventListener("scroll", onScrollNav, { passive: true });
  onScrollNav();

  const burger = $(".nav-burger"), menu = $(".mobile-menu");
  if (burger && menu) {
    burger.addEventListener("click", () => {
      const open = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", String(open));
      document.body.classList.toggle("menu-open", open);
      $$(".mobile-menu a").forEach((a, i) => a.style.transitionDelay = open ? `${0.05 + i * 0.05}s` : "0s");
    });
    $$(".mobile-menu a").forEach(a => a.addEventListener("click", () => {
      menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); document.body.classList.remove("menu-open");
    }));
  }

  /* ---------- reveals ---------- */
  const rvs = $$(".rv");
  if (rvs.length && !reduced && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    rvs.forEach(el => io.observe(el));
  } else rvs.forEach(el => el.classList.add("in"));

  /* ---------- back to top ---------- */
  const backtop = document.createElement("button");
  backtop.className = "backtop no-print";
  backtop.setAttribute("aria-label", "Back to top");
  backtop.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  backtop.addEventListener("click", () => scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }));
  document.body.appendChild(backtop);
  addEventListener("scroll", () => backtop.classList.toggle("show", scrollY > 700), { passive: true });

  /* ---------- footer year ---------- */
  $$("[data-year]").forEach(el => el.textContent = new Date().getFullYear());

  /* ---------- copy / print ---------- */
  $$("[data-copy]").forEach(btn => btn.addEventListener("click", async () => {
    const target = btn.dataset.copy ? $(btn.dataset.copy) : null;
    const text = btn.dataset.copyText || (target ? target.innerText : location.href);
    try { await navigator.clipboard.writeText(text); toast("Copied to clipboard", "", "ok"); }
    catch {
      const ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); toast("Copied to clipboard", "", "ok"); }
      catch { toast("Copy failed", "Select and copy manually.", "err"); }
      ta.remove();
    }
  }));
  $$("[data-print]").forEach(btn => btn.addEventListener("click", () => print()));

  /* ---------- hero parallax ---------- */
  const heroSeal = $(".hero-seal"), lobes = $$(".hero-lobe");
  if (heroSeal && !reduced) {
    let raf = null;
    addEventListener("pointermove", (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        const dx = (e.clientX / innerWidth - 0.5), dy = (e.clientY / innerHeight - 0.5);
        heroSeal.style.translate = `${dx * 16}px ${dy * 12}px`;
        lobes.forEach((l, i) => l.style.translate = `${dx * (i ? -26 : 22)}px ${dy * (i ? -18 : 16)}px`);
        raf = null;
      });
    }, { passive: true });
  }

  /* ---------- declaration scrollspy ---------- */
  const toc = $$(".doc-toc a");
  if (toc.length) {
    const secs = toc.map(a => $(a.getAttribute("hash") || a.hash)).filter(Boolean);
    const spy = new IntersectionObserver((es) => {
      es.forEach(e => {
        if (e.isIntersecting) {
          toc.forEach(a => a.classList.toggle("spy-active", a.hash === "#" + e.target.id));
        }
      });
    }, { rootMargin: "-25% 0px -65% 0px" });
    secs.forEach(s => spy.observe(s));
  }

  /* ============================================================
     RIGHTS CHECK WIZARD
     ============================================================ */
  if (page === "rights") {
    const QS = [
      { id: "q1", law: "labor", q: "Are you being paid through a third party you never authorized in writing?", hint: "Someone says \u201cwe pay you through someone else\u201d — but you never signed an authority for it." },
      { id: "q2", law: "privacy", q: "Is your personal data being used, sold, or shared without your written consent?", hint: "Your name, records, contacts, or identity appear in a commercial operation you never agreed to." },
      { id: "q3", law: "contract", q: "Has anyone invoked a contract you don't remember signing?", hint: "A document is being used to claim authority over you, your data, or your services." },
      { id: "q4", law: "consumer", q: "Have refunds or payments been withheld while the responsible party stays unnamed?", hint: "Front-facing agents collect money but cannot — or will not — identify their principal." },
      { id: "q5", law: "trafficking", q: "Were you pressured, deceived, or threatened into work, services, or payments?", hint: "Fraud, coercion, debt pressure, or abuse of a vulnerable situation. Answer only what you're comfortable sharing — nothing is transmitted." },
      { id: "q6", law: "voyeurism", q: "Were intimate images or recordings of you captured or shared without consent?", hint: "RA 9995 applies only where intimate visual material is involved. Nothing you answer here leaves your browser." }
    ];
    const LABEL = { yes: "Yes", no: "No", unsure: "Not sure" };
    const root = $("#wizard");
    let answers = {}, idx = 0;
    const params = new URLSearchParams(location.search);
    if (params.get("a") && ["yes", "no", "unsure"].includes(params.get("a"))) { answers.q1 = params.get("a"); idx = 1; }

    const progressHTML = () => `<div class="wiz-progress" aria-hidden="true">${QS.map((_, i) =>
      `<div class="wiz-seg ${i < idx ? "done" : i === idx ? "current" : ""}"><i></i></div>`).join("")}</div>`;

    function renderQuestion() {
      const q = QS[idx];
      root.innerHTML = `${progressHTML()}
        <div class="wiz-card wiz-stage">
          <span class="wiz-qno">Question ${idx + 1} of ${QS.length}</span>
          <h2 class="wiz-question">${esc(q.q)}</h2>
          <p class="wiz-hint">${esc(q.hint)}</p>
          <div class="wiz-options">
            <button class="wiz-opt" data-a="yes"><span class="key">Y</span><span>Yes<small>This is happening or happened to me</small></span></button>
            <button class="wiz-opt" data-a="no"><span class="key">N</span><span>No<small>This does not apply to me</small></span></button>
            <button class="wiz-opt" data-a="unsure"><span class="key">U</span><span>Not sure<small>I can't tell — it may need verification</small></span></button>
          </div>
          <div class="wiz-nav">
            <button class="btn btn-quiet btn-sm" id="wizBack" ${idx === 0 ? "disabled" : ""}>← Back</button>
            <button class="btn btn-quiet btn-sm" id="wizRestart">Restart</button>
          </div>
        </div>`;
      $$(".wiz-opt", root).forEach(b => b.addEventListener("click", () => answer(b.dataset.a)));
      $("#wizBack", root)?.addEventListener("click", () => { if (idx > 0) { idx--; renderQuestion(); } });
      $("#wizRestart", root)?.addEventListener("click", restart);
    }
    function answer(a) { answers[QS[idx].id] = a; idx++; idx >= QS.length ? renderResults() : renderQuestion(); }
    function restart() { answers = {}; idx = 0; history.replaceState(null, "", location.pathname); renderQuestion(); }

    function renderResults() {
      const flagged = QS.filter(q => answers[q.id] === "yes");
      const unsure = QS.filter(q => answers[q.id] === "unsure");
      const laws = window.TOROBORN.laws;
      const card = (q, soft) => {
        const L = laws[q.law];
        return `<div class="result-card ${soft ? "soft" : ""}" style="animation-delay:${Math.random() * 0.1}s">
          <div><h3>${soft ? "Worth verifying — " : ""}${esc(L.title)}</h3><p>${esc(L.body)}</p>
          <div class="links">${L.links.map(([t, h]) => `<a href="${h}">${esc(t)} →</a>`).join("")}</div></div></div>`;
      };
      const none = flagged.length === 0 && unsure.length === 0;
      root.innerHTML = `${progressHTML()}
        <div class="wiz-card wiz-stage wiz-results">
          <span class="stamp ${none ? "stamp-moss" : ""}">${none ? "No indicators flagged" : "Review complete"}</span>
          <h2>${none ? "Nothing flagged — the record stays here." : `${flagged.length} indicator${flagged.length === 1 ? "" : "s"} flagged${unsure.length ? `, ${unsure.length} to verify` : ""}.`}</h2>
          <p class="wiz-summary">${QS.map(q => `${q.id.toUpperCase()}:${LABEL[answers[q.id]] || "—"}`).join(" · ")}</p>
          ${flagged.map(q => card(q, false)).join("")}
          ${unsure.map(q => card(q, true)).join("")}
          ${none ? `<p class="lede">Based on your answers, none of the six indicators are present. If circumstances change, this check — and the action plans — remain available. Answers never left your browser.</p>` : ""}
          <div class="wiz-nav">
            <button class="btn btn-ghost btn-sm" id="wizCopy">Copy summary</button>
            <div style="display:flex;gap:10px">
              <button class="btn btn-quiet btn-sm" id="wizPrint">Print</button>
              <button class="btn btn-sm" id="wizAgain">Run again</button>
            </div>
          </div>
          <p class="wiz-disclaimer">This check is informational, runs entirely in your browser, and transmits nothing. It is not legal advice and makes no determination of liability — it maps your answers to statutes and step-by-step plans so you can seek verification from the competent authorities.</p>
        </div>`;
      $("#wizAgain", root).addEventListener("click", restart);
      $("#wizPrint", root).addEventListener("click", () => print());
      $("#wizCopy", root).addEventListener("click", async () => {
        const lines = [`Toroborn Rights Check — ${new Date().toISOString().slice(0, 10)}`,
          ...QS.map(q => `${q.q} → ${LABEL[answers[q.id]] || "—"}`),
          `Indicators flagged: ${flagged.length ? flagged.map(q => window.TOROBORN.laws[q.law].title).join("; ") : "none"}`,
          `Informational only — not legal advice. Record: ${location.origin}`];
        try { await navigator.clipboard.writeText(lines.join("\n")); toast("Summary copied", "Paste it into your evidence log.", "ok"); }
        catch { toast("Copy failed", "", "err"); }
      });
      root.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    }

    addEventListener("keydown", (e) => {
      if (e.target.matches("input,textarea,select") || idx >= QS.length) return;
      const k = e.key.toLowerCase();
      if (k === "y") answer("yes"); else if (k === "n") answer("no"); else if (k === "u") answer("unsure");
      else if (e.key === "ArrowLeft" && idx > 0) { idx--; renderQuestion(); }
    });
    renderQuestion();
  }

  /* ============================================================
     ACTION PLANS — accordions + persistent checklists
     ============================================================ */
  if (page === "plans") {
    $$(".plan").forEach((plan, pi) => {
      const id = plan.id || `plan-${pi}`;
      const key = `toroborn.${id}`;
      const boxes = $$("input[type=checkbox]", plan);
      const bar = $(".plan-bar i", plan), pct = $(".plan-pct", plan);
      let saved = [];
      try { saved = JSON.parse(localStorage.getItem(key) || "[]"); } catch { }
      boxes.forEach((b, i) => { b.checked = saved.includes(i); b.closest(".step").classList.toggle("done", b.checked); });

      const update = () => {
        const done = boxes.filter(b => b.checked).length;
        const p = boxes.length ? Math.round(done / boxes.length * 100) : 0;
        bar.style.width = p + "%"; pct.textContent = p + "%";
        plan.classList.toggle("complete", p === 100);
        localStorage.setItem(key, JSON.stringify(boxes.map((b, i) => b.checked ? i : -1).filter(i => i >= 0)));
      };
      boxes.forEach(b => b.addEventListener("change", () => {
        b.closest(".step").classList.toggle("done", b.checked); update();
        if (plan.classList.contains("complete")) toast("Plan complete", "Every step checked. Keep your records.", "ok");
      }));
      update();

      $(".plan-head", plan).addEventListener("click", () => plan.classList.toggle("open"));
      $(".plan-reset", plan)?.addEventListener("click", () => {
        boxes.forEach(b => { b.checked = false; b.closest(".step").classList.remove("done"); });
        update(); toast("Plan reset", "", "warn");
      });
      if (pi === 0) plan.classList.add("open");
    });
    if (location.hash) {
      const target = $(location.hash);
      if (target?.classList.contains("plan")) { target.classList.add("open"); setTimeout(() => target.scrollIntoView({ behavior: reduced ? "auto" : "smooth" }), 150); }
    }
  }

  /* ============================================================
     JOURNAL — search, filter, sort
     ============================================================ */
  if (page === "journal") {
    const cards = $$(".jcard");
    const grid = $("#journalGrid");
    const count = $("#journalCount");
    const empty = $("#journalEmpty");
    const search = $("#journalSearch");
    const sort = $("#journalSort");
    let tag = "all", term = "";

    const apply = () => {
      let shown = 0;
      cards.forEach(c => {
        const hay = (c.dataset.title + " " + c.dataset.tags + " " + c.textContent).toLowerCase();
        const ok = (tag === "all" || c.dataset.tags.includes(tag)) && (!term || hay.includes(term));
        c.style.display = ok ? "" : "none";
        if (ok) shown++;
      });
      count.textContent = `${shown} of ${cards.length} entries`;
      empty.style.display = shown ? "none" : "";
    };
    let deb;
    search.addEventListener("input", () => { clearTimeout(deb); deb = setTimeout(() => { term = search.value.trim().toLowerCase(); apply(); }, 120); });
    $$(".fchip").forEach(ch => ch.addEventListener("click", () => {
      $$(".fchip").forEach(c => c.classList.remove("active")); ch.classList.add("active");
      tag = ch.dataset.tag; apply();
    }));
    sort.addEventListener("change", () => {
      const dir = sort.value === "oldest" ? 1 : -1;
      [...cards].sort((a, b) => dir * a.dataset.date.localeCompare(b.dataset.date)).forEach(c => grid.appendChild(c));
    });
    apply();
  }

  /* ============================================================
     TESTIMONIALS — render + submit
     ============================================================ */
  if (page === "testimonials") {
    const grid = $("#tGrid");
    const initials = (n) => n.split(/\s+/).map(w => w[0]).join("").slice(0, 2).toUpperCase();
    const cardHTML = (t, i) => `
      <article class="tcard ${t.specimen ? "tcard-specimen" : ""}" style="animation-delay:${Math.min(i * 0.07, 0.4)}s">
        ${t.specimen ? '<span class="stamp stamp-azure">Specimen · format preview</span>' : t.keeper ? '<span class="stamp stamp-brass">Record keeper</span>' : '<span class="stamp stamp-moss">Reviewed · published</span>'}
        <blockquote>${esc(t.message)}</blockquote>
        <div class="tcard-who">
          <div class="tcard-avatar">${esc(initials(t.name || "A"))}</div>
          <div><b>${esc(t.name || "Anonymous")}</b><small>${esc(t.role || "Community voice")}${t.created_at ? " · " + esc(String(t.created_at).slice(0, 10)) : ""}</small></div>
        </div>
      </article>`;
    const seeds = window.TOROBORN.testimonialSeeds;
    const renderAll = (live) => {
      const keeper = seeds.filter(s => s.keeper), specimen = seeds.filter(s => s.specimen);
      grid.innerHTML = [...keeper, ...live, ...specimen].map(cardHTML).join("");
      const c = $("#tCount"); if (c) c.textContent = String(keeper.length + live.length);
    };
    renderAll([]);
    fetch("/api/testimonials", { headers: { accept: "application/json" } })
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(d => { if (d.ok && Array.isArray(d.items) && d.items.length) renderAll(d.items); })
      .catch(() => { /* static seeds remain; form will report if API is down */ });

    const form = $("#tForm"), msg = $("#tMsg"), btn = $("#tSubmit"), ta = $("#tMessage"), counter = $("#tCountChars");
    ta.addEventListener("input", () => {
      const n = ta.value.length;
      counter.textContent = `${n} / 2000`;
      counter.classList.toggle("over", n > 2000);
    });
    const showMsg = (cls, html) => { msg.className = `form-msg show ${cls}`; msg.innerHTML = html; };
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const data = {
        name: $("#tName").value.trim(), role: $("#tRole").value.trim(),
        message: ta.value.trim(), contact: $("#tContact").value.trim(),
        consent: $("#tConsent").checked, website: $("#tWebsite").value
      };
      if (data.website) return; // honeypot
      if (data.message.length < 20) return showMsg("err", "Please describe your experience in at least 20 characters — specifics help reviewers verify it.");
      if (data.message.length > 2000) return showMsg("err", "Please keep your account under 2,000 characters.");
      if (!data.consent) return showMsg("err", "Please confirm the moderation consent checkbox — nothing publishes without review.");
      btn.disabled = true; btn.innerHTML = '<span class="spin"></span> Submitting…';
      try {
        const r = await fetch("/api/testimonials", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) });
        const d = await r.json().catch(() => ({}));
        if (r.ok && d.ok) {
          form.reset(); counter.textContent = "0 / 2000";
          showMsg("ok", `<b>Received — pending review.</b> Your account was logged as entry #${esc(d.id)} and will only appear after the record keeper reviews it. Thank you for putting it on record.`);
          toast("Submission received", "Status: pending review", "ok");
        } else if (r.status === 503) {
          showMsg("warn", "The submission service is temporarily unavailable. Your text is preserved above — please try again shortly.");
        } else {
          showMsg("err", esc(d.error || "The submission could not be accepted. Please review the fields and try again."));
        }
      } catch {
        showMsg("warn", "Could not reach the submission service. Your text is preserved above — please try again later.");
      } finally { btn.disabled = false; btn.textContent = "Submit for review"; }
    });
  }

  /* ============================================================
     ADMIN — moderation console
     ============================================================ */
  if (page === "admin") {
    const gate = $("#adminGate"), panel = $("#adminPanel"), keyInput = $("#adminKey");
    const list = $("#adminList"), tabs = $$(".admin-tab");
    let items = [], tab = "pending";
    const key = () => sessionStorage.getItem("toroborn.adminKey") || "";
    const headers = () => ({ "content-type": "application/json", "x-admin-key": key() });

    async function load() {
      try {
        const r = await fetch("/api/testimonials?status=all", { headers: headers() });
        if (r.status === 401) { sessionStorage.removeItem("toroborn.adminKey"); gate.style.display = ""; panel.classList.remove("show"); toast("Key rejected", "Enter the record-keeper key.", "err"); return false; }
        if (!r.ok) throw new Error();
        const d = await r.json(); items = d.items || [];
        gate.style.display = "none"; panel.classList.add("show");
        render(); return true;
      } catch { toast("Service unreachable", "The moderation API is not available right now.", "err"); return false; }
    }
    function render() {
      const counts = { pending: 0, approved: 0, rejected: 0 };
      items.forEach(i => counts[i.status] = (counts[i.status] || 0) + 1);
      tabs.forEach(t => { const n = $(".n", t); if (n) n.textContent = t.dataset.tab === "all" ? items.length : (counts[t.dataset.tab] || 0); t.classList.toggle("active", t.dataset.tab === tab); });
      const rows = items.filter(i => tab === "all" || i.status === tab);
      list.innerHTML = rows.length ? rows.map(i => `
        <div class="admin-row" data-id="${i.id}">
          <div class="admin-row-head">
            <b>${esc(i.name)} <small style="color:var(--mute);font-weight:400">${esc(i.role || "")}</small></b>
            <span class="meta"><span class="status-dot status-${i.status}"></span> ${esc(i.status)} · #${i.id} · ${esc(String(i.created_at || "").slice(0, 16))}</span>
          </div>
          <blockquote>${esc(i.message)}</blockquote>
          ${i.contact ? `<div class="contact">private contact (never published): ${esc(i.contact)}</div>` : ""}
          <div class="admin-actions">
            ${i.status !== "approved" ? `<button class="btn btn-moss btn-sm" data-act="approve">Approve · publish</button>` : ""}
            ${i.status !== "rejected" ? `<button class="btn btn-quiet btn-sm" data-act="reject">Reject</button>` : ""}
            <button class="btn btn-danger btn-sm" data-act="delete">Delete</button>
          </div>
        </div>`).join("")
        : `<div class="empty-state"><span class="stamp stamp-brass">Queue clear</span><p>No entries in this view. New submissions appear here for review before anything is published.</p></div>`;

      $$(".admin-row button", list).forEach(b => b.addEventListener("click", async () => {
        const row = b.closest(".admin-row"), id = row.dataset.id, act = b.dataset.act;
        if (act === "delete" && !b.dataset.armed) {
          b.dataset.armed = "1"; b.textContent = "Confirm delete?";
          setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.textContent = "Delete"; } }, 2600);
          return;
        }
        b.disabled = true;
        try {
          const r = await fetch(`/api/testimonials/${id}`, act === "delete"
            ? { method: "DELETE", headers: headers() }
            : { method: "PATCH", headers: headers(), body: JSON.stringify({ action: act }) });
          if (!r.ok) throw new Error();
          row.classList.add("removing");
          toast(act === "approve" ? "Approved — now public" : act === "reject" ? "Rejected — hidden" : "Deleted permanently", `Entry #${id}`, act === "approve" ? "ok" : "warn");
          setTimeout(load, 420);
        } catch { toast("Action failed", "Try again.", "err"); b.disabled = false; }
      }));
    }
    tabs.forEach(t => t.addEventListener("click", () => { tab = t.dataset.tab; render(); }));
    $("#adminLogin").addEventListener("submit", async (e) => {
      e.preventDefault();
      sessionStorage.setItem("toroborn.adminKey", keyInput.value.trim());
      keyInput.value = "";
      if (await load()) toast("Console unlocked", "Nothing publishes without your review.", "ok");
    });
    $("#adminRefresh")?.addEventListener("click", load);
    $("#adminLogout")?.addEventListener("click", () => { sessionStorage.removeItem("toroborn.adminKey"); location.reload(); });
    if (key()) load();
  }
})();
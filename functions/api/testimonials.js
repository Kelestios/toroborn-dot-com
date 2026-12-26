/* Toroborn — testimonials API (Cloudflare Pages Functions + D1)
   GET  /api/testimonials            → approved entries (public)
   GET  /api/testimonials?status=…   → any status (requires x-admin-key)
   POST /api/testimonials            → submit a pending entry
*/
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

const isAdmin = (request, env) => {
  const k = String(env.ADMIN_KEY || "").trim();
  return Boolean(k) && (request.headers.get("x-admin-key") || "").trim() === k;
};

export async function onRequestGet({ request, env }) {
  if (!env.DB) return json({ ok: false, error: "storage_unavailable", items: [] }, 503);
  const url = new URL(request.url);
  const status = url.searchParams.get("status") || "approved";
  const admin = isAdmin(request, env);
  try {
    let stmt;
    if (admin && status === "all") {
      stmt = env.DB.prepare("SELECT id,name,role,message,contact,status,created_at,reviewed_at FROM testimonials ORDER BY id DESC LIMIT 500");
    } else if (admin && ["pending", "approved", "rejected"].includes(status)) {
      stmt = env.DB.prepare("SELECT id,name,role,message,contact,status,created_at,reviewed_at FROM testimonials WHERE status=?1 ORDER BY id DESC LIMIT 500").bind(status);
    } else {
      stmt = env.DB.prepare("SELECT id,name,role,message,created_at FROM testimonials WHERE status='approved' ORDER BY id DESC LIMIT 200");
    }
    const { results } = await stmt.all();
    return json({ ok: true, items: results || [] });
  } catch {
    return json({ ok: false, error: "query_failed", items: [] }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ ok: false, error: "Submission service temporarily unavailable." }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ ok: false, error: "Invalid JSON body." }, 400); }

  const clean = (v, max) => String(v ?? "").trim().slice(0, max);
  const name = clean(body.name, 80) || "Anonymous";
  const role = clean(body.role, 80);
  const message = clean(body.message, 2100);
  const contact = clean(body.contact, 120);

  if (clean(body.website, 200)) return json({ ok: false, error: "Rejected." }, 400); // honeypot
  if (body.consent !== true) return json({ ok: false, error: "Moderation consent is required." }, 400);
  if (message.length < 20) return json({ ok: false, error: "Please describe your experience in at least 20 characters." }, 400);
  if (message.length > 2000) return json({ ok: false, error: "Please keep your account under 2,000 characters." }, 400);

  try {
    const res = await env.DB.prepare(
      "INSERT INTO testimonials (name, role, message, contact, status) VALUES (?1, ?2, ?3, ?4, 'pending')"
    ).bind(name, role, message, contact).run();
    return json({ ok: true, id: res.meta.last_row_id, status: "pending" }, 201);
  } catch {
    return json({ ok: false, error: "Could not record the submission. Please try again." }, 500);
  }
}
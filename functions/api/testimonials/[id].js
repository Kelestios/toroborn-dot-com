/* Toroborn — moderation actions (admin key required)
   PATCH  /api/testimonials/:id  {action:"approve"|"reject"}
   DELETE /api/testimonials/:id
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

export async function onRequestPatch({ request, env, params }) {
  if (!isAdmin(request, env)) return json({ ok: false, error: "Unauthorized." }, 401);
  if (!env.DB) return json({ ok: false, error: "storage_unavailable" }, 503);
  const id = Number(params.id);
  if (!Number.isInteger(id) || id < 1) return json({ ok: false, error: "Invalid id." }, 400);
  let body;
  try { body = await request.json(); } catch { return json({ ok: false, error: "Invalid JSON body." }, 400); }
  const map = { approve: "approved", reject: "rejected" };
  const status = map[body.action];
  if (!status) return json({ ok: false, error: "Unknown action." }, 400);
  try {
    const res = await env.DB.prepare(
      "UPDATE testimonials SET status=?1, reviewed_at=datetime('now') WHERE id=?2"
    ).bind(status, id).run();
    if (!res.meta.changes) return json({ ok: false, error: "Entry not found." }, 404);
    return json({ ok: true, id, status });
  } catch {
    return json({ ok: false, error: "Update failed." }, 500);
  }
}

export async function onRequestDelete({ request, env, params }) {
  if (!isAdmin(request, env)) return json({ ok: false, error: "Unauthorized." }, 401);
  if (!env.DB) return json({ ok: false, error: "storage_unavailable" }, 503);
  const id = Number(params.id);
  if (!Number.isInteger(id) || id < 1) return json({ ok: false, error: "Invalid id." }, 400);
  try {
    const res = await env.DB.prepare("DELETE FROM testimonials WHERE id=?1").bind(id).run();
    if (!res.meta.changes) return json({ ok: false, error: "Entry not found." }, 404);
    return json({ ok: true, id, deleted: true });
  } catch {
    return json({ ok: false, error: "Delete failed." }, 500);
  }
}
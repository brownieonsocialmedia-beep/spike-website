const ALLOWED_STATUSES = new Set(["operational", "maintenance", "major_outage"]);
const ALLOWED_CATEGORIES = new Set(["incident", "improvement", "maintenance", "resolved", "notice"]);

export async function onRequestPost({ request, env }) {
  const expectedSecret = env.SPIKE_STATUS_API_SECRET;
  const authorization = request.headers.get("Authorization") || "";
  if (!expectedSecret || authorization !== `Bearer ${expectedSecret}`) {
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const now = new Date().toISOString();
  try {
    if (body.type === "heartbeat") {
      await env.Spike.prepare(
        "UPDATE spike_status SET heartbeat_at = ? WHERE id = 1"
      ).bind(now).run();
      return Response.json({ ok: true, type: "heartbeat" }, {
        headers: { "Cache-Control": "no-store" },
      });
    }

    if (body.type === "set_status") {
      if (!ALLOWED_STATUSES.has(body.status)) {
        return Response.json({ error: "Unsupported status." }, { status: 400 });
      }
      if (typeof body.message !== "string" || !body.message.trim() || body.message.length > 300) {
        return Response.json({ error: "Message must be 1–300 characters." }, { status: 400 });
      }
      await env.Spike.prepare(
        "UPDATE spike_status SET status = ?, message = ?, updated_at = ? WHERE id = 1"
      ).bind(body.status, body.message.trim(), now).run();
      await env.Spike.prepare(
        "INSERT INTO spike_status_updates (category, title, message, state, created_at) VALUES (?, ?, ?, ?, ?)"
      ).bind("status", "Status changed", body.message.trim(), "resolved", now).run();
      return Response.json({ ok: true, type: "set_status" }, {
        headers: { "Cache-Control": "no-store" },
      });
    }

    if (body.type === "add_update") {
      if (!ALLOWED_CATEGORIES.has(body.category)) {
        return Response.json({ error: "Unsupported update category." }, { status: 400 });
      }
      if (typeof body.title !== "string" || !body.title.trim() || body.title.length > 80) {
        return Response.json({ error: "Title must be 1–80 characters." }, { status: 400 });
      }
      if (typeof body.message !== "string" || !body.message.trim() || body.message.length > 300) {
        return Response.json({ error: "Message must be 1–300 characters." }, { status: 400 });
      }
      const state = body.state === "ongoing" ? "ongoing" : "resolved";
      if (body.category === "resolved") {
        await env.Spike.prepare(
          "UPDATE spike_status_updates SET state = 'resolved' WHERE state = 'ongoing' AND category IN ('incident', 'maintenance')"
        ).run();
      }
      await env.Spike.prepare(
        "INSERT INTO spike_status_updates (category, title, message, state, created_at) VALUES (?, ?, ?, ?, ?)"
      ).bind(body.category, body.title.trim(), body.message.trim(), state, now).run();
      return Response.json({ ok: true, type: "add_update" }, {
        headers: { "Cache-Control": "no-store" },
      });
    }

    return Response.json({ error: "Unknown update type." }, { status: 400 });
  } catch (error) {
    return Response.json({ error: "Could not save status." }, { status: 500 });
  }
}
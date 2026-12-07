const OFFLINE_AFTER_MS = 90_000;

export async function onRequestGet({ env }) {
  try {
    const [row, updates] = await Promise.all([
      env.Spike.prepare(
        "SELECT status, message, updated_at, heartbeat_at FROM spike_status WHERE id = 1"
      ).first(),
      env.Spike.prepare(
        "SELECT id, category, title, message, state, created_at FROM spike_status_updates ORDER BY id DESC LIMIT 20"
      ).all(),
    ]);

    const updateRows = updates.results || [];
    const history = updateRows.map((item) => ({
      id: item.id,
      category: item.category,
      title: item.title,
      message: item.message,
      state: item.state,
      createdAt: item.created_at,
    }));

    if (!row) {
      return Response.json({
        status: "offline",
        title: "Offline",
        message: "Spike isn't responding right now.",
        updatedAt: null,
        heartbeatAt: null,
        history,
      }, { headers: { "Cache-Control": "no-store" } });
    }

    const heartbeatMs = row.heartbeat_at ? Date.parse(row.heartbeat_at) : 0;
    const isOffline = !heartbeatMs || (Date.now() - heartbeatMs > OFFLINE_AFTER_MS);
    const status = isOffline ? "offline" : row.status;
    const titles = {
      operational: "All Systems Go!",
      maintenance: "Improvements Underway",
      major_outage: "Major Service Disruption",
      offline: "Offline",
    };
    const defaultMessages = {
      operational: "Spike is up and running normally.",
      maintenance: "We're working on improvements. Everything else remains operational.",
      major_outage: "Spike is experiencing a major issue. We're working to restore service.",
      offline: "Spike isn't responding right now.",
    };

    return Response.json({
      status,
      title: titles[status],
      message: isOffline ? defaultMessages.offline : (row.message || defaultMessages[status]),
      updatedAt: row.updated_at,
      heartbeatAt: row.heartbeat_at,
      history,
      activeIssues: updateRows.filter((item) => item.state === "ongoing" && ["incident", "maintenance"].includes(item.category)).map((item) => ({ title: item.title, message: item.message, category: item.category, createdAt: item.created_at })),
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return Response.json({ error: "Status is temporarily unavailable." }, {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
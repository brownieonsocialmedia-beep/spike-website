(() => {
  const panel = document.querySelector("[data-status-panel]");
  if (!panel) return;

  const title = panel.querySelector("[data-status-title]");
  const message = panel.querySelector("[data-status-message]");
  const updated = panel.querySelector("[data-status-updated]");
  const refresh = panel.querySelector("[data-status-refresh]");
  const titles = {
    operational: "All Systems Go!",
    maintenance: "Improvements Underway",
    major_outage: "Major Service Disruption",
    offline: "Offline",
  };
  const defaults = {
    operational: "Spike is up and running normally.",
    maintenance: "We're working on improvements. Everything else remains operational.",
    major_outage: "Spike is experiencing a major issue. We're working to restore service.",
    offline: "Spike isn't responding right now.",
  };

  function formatDate(value) {
    if (!value) return "Not available yet";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Not available yet";
    return date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  }

  async function loadStatus() {
    try {
      const response = await fetch("/api/status", { cache: "no-store" });
      if (!response.ok) throw new Error("Status request failed");
      const data = await response.json();
      const state = titles[data.status] ? data.status : "offline";
      panel.dataset.status = state;
      title.textContent = data.title || titles[state];
      message.textContent = data.message || defaults[state];
      updated.textContent = `Last status change: ${formatDate(data.updatedAt)}`;
      panel.classList.remove("status-error");
      refresh.textContent = "This page checks Spike's connection automatically every 30 seconds.";
    } catch {
      panel.dataset.status = "offline";
      title.textContent = "Status temporarily unavailable";
      message.textContent = "We couldn't reach the status service just now. Please try again in a moment.";
      updated.textContent = "Last status change: unavailable";
      panel.classList.add("status-error");
    }
  }

  loadStatus();
  window.setInterval(loadStatus, 30_000);
})();
(() => {
  const panel = document.querySelector("[data-status-panel]");
  if (!panel) return;

  const title = panel.querySelector("[data-status-title]");
  const message = panel.querySelector("[data-status-message]");
  const updated = panel.querySelector("[data-status-updated]");
  const refresh = panel.querySelector("[data-status-refresh]");
  const historyList = document.querySelector("[data-history-list]");
  const issueBox = document.querySelector("[data-known-issues]");
  const issueList = document.querySelector("[data-known-issues-list]");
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
  const updateKinds = {
    incident: { icon: "⚠️", label: "Incident" },
    improvement: { icon: "✨", label: "Improvement" },
    maintenance: { icon: "🔧", label: "Maintenance" },
    resolved: { icon: "✅", label: "Resolved" },
    notice: { icon: "📌", label: "Notice" },
    status: { icon: "📡", label: "Status update" },
  };

  function formatDate(value) {
    if (!value) return "Not available yet";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Not available yet";
    return date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  }

  function renderHistory(items) {
    if (!historyList) return;
    historyList.replaceChildren();
    if (!Array.isArray(items) || items.length === 0) {
      const empty = document.createElement("p");
      empty.className = "history-empty";
      empty.textContent = "No updates just yet. Spike's history will appear here when there's news to share.";
      historyList.append(empty);
      return;
    }
    for (const item of items) {
      const kind = updateKinds[item.category] || updateKinds.notice;
      const article = document.createElement("article");
      article.className = "history-item";
      article.dataset.category = item.category || "notice";
      const icon = document.createElement("div");
      icon.className = "history-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = kind.icon;
      const content = document.createElement("div");
      const heading = document.createElement("h3");
      heading.textContent = item.title || kind.label;
      const description = document.createElement("p");
      description.textContent = item.message || "";
      const meta = document.createElement("div");
      meta.className = "history-meta";
      const category = document.createElement("span");
      category.className = "history-tag";
      category.textContent = kind.label;
      const state = document.createElement("span");
      state.className = "history-tag";
      state.dataset.state = item.state || "resolved";
      state.textContent = item.state === "ongoing" ? "Ongoing" : "Resolved";
      const date = document.createElement("time");
      date.dateTime = item.createdAt || "";
      date.textContent = formatDate(item.createdAt);
      meta.append(category, state, date);
      content.append(heading, description, meta);
      if (item.state === "resolved" && item.resolvedAt) {
        const resolved = document.createElement("p");
        resolved.className = "history-resolution";
        resolved.textContent = `Resolved ${formatDate(item.resolvedAt)}${item.resolutionMessage ? ` — ${item.resolutionMessage}` : ""}`;
        content.append(resolved);
      }
      article.append(icon, content);
      historyList.append(article);
    }
  }

  function renderKnownIssues(items) {
    if (!issueBox || !issueList) return;
    issueList.replaceChildren();
    if (!Array.isArray(items) || items.length === 0) {
      issueBox.hidden = true;
      return;
    }
    issueBox.hidden = false;
    for (const item of items) {
      const entry = document.createElement("div");
      entry.className = "known-issue-item";
      const heading = document.createElement("strong");
      heading.textContent = item.title || "Known issue";
      const description = document.createElement("p");
      description.textContent = item.message || "";
      entry.append(heading, description);
      issueList.append(entry);
    }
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
      renderHistory(data.history || []);
      renderKnownIssues(data.activeIssues || []);
    } catch {
      panel.dataset.status = "offline";
      title.textContent = "Status temporarily unavailable";
      message.textContent = "We couldn't reach the status service just now. Please try again in a moment.";
      updated.textContent = "Last status change: unavailable";
      panel.classList.add("status-error");
      if (historyList) historyList.innerHTML = '<p class="history-empty">Update history is temporarily unavailable.</p>';
      if (issueBox) issueBox.hidden = true;
    }
  }

  loadStatus();
  window.setInterval(loadStatus, 30_000);
})();
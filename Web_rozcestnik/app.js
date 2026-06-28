(() => {
  "use strict";

  const list = document.getElementById("eventList");
  const empty = document.getElementById("emptyState");
  const error = document.getElementById("errorState");
  const count = document.getElementById("eventCount");

  async function loadProjects() {
    const sources = ["./projects.php", "./projects.json"];
    let lastError = null;
    for (const source of sources) {
      try {
        const response = await fetch(`${source}?t=${Date.now()}`, { cache: "no-store" });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const payload = await response.json();
        if (!Array.isArray(payload.projects)) throw new Error("Neplatn\u00fd seznam projekt\u016f");
        return payload.projects;
      } catch (reason) {
        lastError = reason;
      }
    }
    throw lastError || new Error("Seznam projekt\u016f nen\u00ed dostupn\u00fd");
  }

  function projectLink(project, index) {
    const link = document.createElement("a");
    link.className = "event-link";
    link.href = project.url;
    link.innerHTML = `
      <span class="event-icon" aria-hidden="true">${String(index + 1).padStart(2, "0")}</span>
      <span class="event-copy">
        <strong class="event-name"></strong>
        <span class="event-detail"></span>
      </span>
      <span class="event-arrow" aria-hidden="true">&rsaquo;</span>`;
    link.querySelector(".event-name").textContent = project.name;
    link.querySelector(".event-detail").textContent = project.detail || "Otev\u0159\u00edt Band Review";
    return link;
  }

  function render(projects) {
    list.replaceChildren(...projects.map(projectLink));
    list.hidden = projects.length === 0;
    empty.hidden = projects.length !== 0;
    error.hidden = true;
    count.textContent = projects.length === 1 ? "1 akce" : `${projects.length} akc\u00ed`;
  }

  loadProjects().then(render).catch((reason) => {
    console.error(reason);
    list.hidden = true;
    empty.hidden = true;
    error.hidden = false;
    count.textContent = "Chyba";
  });
})();

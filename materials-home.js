document.addEventListener("DOMContentLoaded", async () => {
  const escapeHtml = (value) =>
    String(value ?? "").replace(
      /[&<>'"]/g,
      (char) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          "'": "&#39;",
          '"': "&quot;",
        })[char],
    );
  try {
    const response = await fetch("materials.json", { cache: "no-store" });
    if (!response.ok) throw new Error("Materials registry unavailable");
    const data = await response.json();
    const home = document.querySelector('[data-view="home"]');
    if (home && data.imageCollections?.length) {
      const strip = document.createElement("section");
      strip.className = "home-section";
      strip.innerHTML =
        '<div class="section-title"><span>NEW.MATERIALS</span><a href="materials.html">OPEN MATERIALS →</a></div><div class="record-grid materials-home-grid"></div>';
      const grid = strip.querySelector(".materials-home-grid");
      grid.innerHTML = data.imageCollections
        .map((item) => {
          const preview = String(item.preview || "");
          const safePreview =
            preview.startsWith("images/") && !preview.split("/").includes("..")
              ? preview
              : "";
          return (
            '<a class="record-card" href="materials.html"><img class="record-image" src="' +
            escapeHtml(safePreview) +
            '" alt="' +
            escapeHtml(item.title) +
            '" loading="lazy" decoding="async"><span class="record-info"><span class="record-id">MATERIAL</span><span class="record-title">' +
            escapeHtml(item.title) +
            '</span><span class="record-meta">SOURCE COLLECTION</span></span></a>'
          );
        })
        .join("");
      // This is homepage content. Inserting it beside a routed view left the strip
      // visible on every hash route, even when the gallery itself was hidden.
      home.appendChild(strip);
    }
    const relationScript = document.createElement("script");
    relationScript.src = "material-relations.js";
    document.body.appendChild(relationScript);
  } catch (error) {
    console.warn("Materials layer unavailable", error);
  }
});

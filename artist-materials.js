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
  const view = document.querySelector('[data-view="index"]');
  if (!view) return;
  try {
    const response = await fetch("artist-materials.json", {
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Artist text registry unavailable");
    const data = await response.json();
    const section = document.createElement("section");
    section.className = "home-section artist-text-section";
    section.innerHTML =
      '<div class="section-title"><span>ARTISTS / TEXT-DOCUMENTED</span><span>' +
      String(data.materials.length).padStart(2, "0") +
      ' TEXTS</span></div><div class="index-list artist-material-list"></div>';
    const list = section.querySelector(".artist-material-list");
    list.innerHTML = data.materials
      .map((material, index) => {
        const artist = data.artists.find((item) =>
          item.materialIds?.includes(material.id),
        );
        const title =
          artist?.name || material.title.replace(/ — text archive$/, "");
        return (
          '<button type="button" class="index-row artist-material-row" data-material-path="' +
          escapeHtml(material.path) +
          '" data-material-title="' +
          escapeHtml(title) +
          '"><span class="index-num">TXT-' +
          String(index + 1).padStart(2, "0") +
          '</span><span class="index-name">' +
          escapeHtml(title) +
          '</span><span class="index-role">' +
          escapeHtml(artist?.role || "TEXT ARCHIVE") +
          " → OPEN</span></button>"
        );
      })
      .join("");
    view.appendChild(section);

    list.addEventListener("click", async (event) => {
      const button = event.target.closest("[data-material-path]");
      if (!button) return;
      let dialog = document.getElementById("artistTextDialog");
      if (!dialog) {
        dialog = document.createElement("dialog");
        dialog.id = "artistTextDialog";
        dialog.className = "record-dialog material-dialog";
        dialog.innerHTML =
          '<button class="dialog-close" type="button" aria-label="Close artist text">×</button><div class="artist-text-body"></div>';
        document.body.appendChild(dialog);
        dialog
          .querySelector(".dialog-close")
          .addEventListener("click", () => dialog.close());
        dialog.addEventListener("click", (clickEvent) => {
          if (clickEvent.target === dialog) dialog.close();
        });
      }
      const body = dialog.querySelector(".artist-text-body");
      body.innerHTML =
        '<div class="eyebrow">ARTIST TEXT</div><h2 id="artistTextHeading">' +
        escapeHtml(button.dataset.materialTitle) +
        '</h2><div class="material-reading">LOADING…</div>';
      dialog.setAttribute("aria-labelledby", "artistTextHeading");
      dialog.showModal();
      try {
        const textResponse = await fetch(button.dataset.materialPath, {
          cache: "no-store",
        });
        if (!textResponse.ok) throw new Error("Text file unavailable");
        const sourceText = await textResponse.text();
        body.querySelector(".material-reading").innerHTML =
          "<p>" +
          escapeHtml(sourceText)
            .replace(/\n\n/g, "</p><p>")
            .replace(/\n/g, "<br>") +
          "</p>";
      } catch (_) {
        body.querySelector(".material-reading").textContent =
          "TEXT COULD NOT BE LOADED.";
      }
    });
  } catch (error) {
    console.warn("Artist text layer unavailable", error);
  }
});

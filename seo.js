/* Static-site SEO helpers. The confirmed deployment origin is intentionally supplied at build time. */
(function () {
  const ORIGIN = window.PARAZIT_SITE_ORIGIN || "";
  const setMeta = (selector, attribute, value) => {
    let node = document.head.querySelector(selector);
    if (!node) {
      node = document.createElement("meta");
      const match = selector.match(/\[([^=]+)="([^"]+)"\]/);
      if (match) node.setAttribute(match[1], match[2]);
      document.head.appendChild(node);
    }
    node.setAttribute("content", value);
  };
  const setLink = (rel, href) => {
    let node = document.head.querySelector('link[rel="' + rel + '"]');
    if (!node) {
      node = document.createElement("link");
      node.rel = rel;
      document.head.appendChild(node);
    }
    node.href = href;
  };
  function absolute(path) {
    if (/^https?:\/\//i.test(path || "")) return path;
    if (!ORIGIN) return path || "";
    return new URL(path || "", ORIGIN.replace(/\/$/, "") + "/").href;
  }
  function update(data) {
    if (!data || !data.title) return;
    document.title = data.title;
    if (data.description) {
      setMeta('meta[name="description"]', "name", data.description);
      setMeta('meta[property="og:description"]', "property", data.description);
      setMeta('meta[name="twitter:description"]', "name", data.description);
    }
    setMeta('meta[property="og:title"]', "property", data.title);
    setMeta('meta[name="twitter:title"]', "name", data.title);
    const image = data.image ? absolute(data.image) : "";
    if (image) {
      setMeta('meta[property="og:image"]', "property", image);
      setMeta('meta[property="og:image:alt"]', "property", data.imageAlt || data.title);
      setMeta('meta[name="twitter:image"]', "name", image);
      setMeta('meta[name="twitter:image:alt"]', "name", data.imageAlt || data.title);
    }
    if (data.robots) setMeta('meta[name="robots"]', "name", data.robots);
    if (ORIGIN) {
      const canonical = absolute(location.pathname + location.search);
      setLink("canonical", canonical);
      setMeta('meta[property="og:url"]', "property", canonical);
    }
  }
  window.PARAZIT_SEO = { update, absolute };
  if (ORIGIN) {
    const canonical = absolute(location.pathname);
    setLink("canonical", canonical);
    setMeta('meta[property="og:url"]', "property", canonical);
    setMeta('meta[property="og:image"]', "property", absolute(document.querySelector('meta[property="og:image"]')?.content || "images/venice-1.jpg"));
    setMeta('meta[name="twitter:image"]', "name", absolute(document.querySelector('meta[name="twitter:image"]')?.content || "images/venice-1.jpg"));
  }
})();
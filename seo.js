/* Static-site SEO helpers. A production origin is supplied by site-config.js. */
(function () {
  const ORIGIN = String(window.PARAZIT_SITE_ORIGIN || "").replace(/\/$/, "");
  const setMeta = (key, value, property) => {
    let node = document.head.querySelector(
      "meta[" + (property ? "property" : "name") + '="' + key + '"]',
    );
    if (!node) {
      node = document.createElement("meta");
      node.setAttribute(property ? "property" : "name", key);
      document.head.appendChild(node);
    }
    node.content = value;
  };
  const absolute = (path) => {
    if (/^https?:\/\//i.test(path || "")) return path;
    return ORIGIN ? new URL(path || "", ORIGIN + "/").href : path || "";
  };
  const setCanonical = (path) => {
    if (!ORIGIN) return;
    const url = absolute(path);
    let node = document.head.querySelector('link[rel="canonical"]');
    if (!node) {
      node = document.createElement("link");
      node.rel = "canonical";
      document.head.appendChild(node);
    }
    node.href = url;
    setMeta("og:url", url, true);
  };
  function update(data) {
    if (!data || !data.title) return;
    document.title = data.title;
    if (data.description) {
      setMeta("description", data.description);
      setMeta("og:description", data.description, true);
      setMeta("twitter:description", data.description);
    }
    setMeta("og:title", data.title, true);
    setMeta("twitter:title", data.title);
    if (data.image) {
      const image = absolute(data.image);
      setMeta("og:image", image, true);
      setMeta("og:image:alt", data.imageAlt || data.title, true);
      setMeta("twitter:image", image);
      setMeta("twitter:image:alt", data.imageAlt || data.title);
    }
    if (data.robots) setMeta("robots", data.robots);
    if (ORIGIN) setCanonical(location.pathname + location.search);
  }
  window.PARAZIT_SEO = { update, absolute, setCanonical };
  const imageMeta = document.querySelector('meta[property="og:image"]');
  const twitterImageMeta = document.querySelector('meta[name="twitter:image"]');
  if (ORIGIN && imageMeta && imageMeta.content)
    imageMeta.content = absolute(imageMeta.content);
  if (ORIGIN && twitterImageMeta && twitterImageMeta.content)
    twitterImageMeta.content = absolute(twitterImageMeta.content);
  setCanonical(location.pathname);
})();

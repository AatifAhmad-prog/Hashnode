// Keep article formatting while removing executable markup and unsafe URLs.
export function sanitizeHtml(html = "") {
  const template = document.createElement("template");
  template.innerHTML = String(html);
  const tags = new Set("p div span br h1 h2 h3 h4 h5 h6 b strong i em u s strike del blockquote pre code ul ol li a img figure figcaption hr table thead tbody tr th td sub sup font".split(" "));
  for (const element of [...template.content.querySelectorAll("*")]) {
    if (!tags.has(element.localName) || element.namespaceURI !== "http://www.w3.org/1999/xhtml") {
      element.remove();
      continue;
    }
    for (const attribute of [...element.attributes]) {
      const { name, value } = attribute;
      const url = value.trim();
      const safeUrl = /^https?:\/\//i.test(url) || /^\/(?!\/)/.test(url) || /^#/.test(url);
      const safeImage = /^data:image\/(png|jpeg|gif|webp);base64,[a-z0-9+/=\s]+$/i.test(url);
      if (["class", "alt", "title", "align", "width", "height", "colspan", "rowspan", "color", "face", "size"].includes(name)) continue;
      if (name === "href" && element.localName === "a" && safeUrl) continue;
      if (name === "src" && element.localName === "img" && (safeUrl || safeImage)) continue;
      if (name === "style") {
        const safe = [...element.style].filter((key) => ["color", "background-color", "font-size", "font-family", "font-weight", "font-style", "text-align", "text-decoration", "margin-left"].includes(key)).map((key) => `${key}: ${element.style.getPropertyValue(key)}`).join("; ");
        if (safe) { element.setAttribute("style", safe); continue; }
      }
      element.removeAttribute(name);
    }
  }
  return template.innerHTML;
}

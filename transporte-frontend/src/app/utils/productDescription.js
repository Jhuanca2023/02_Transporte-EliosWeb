/** Plain product field: hide HTML markup without changing the stored value until the user edits it. */
export function descriptionToText(value = "") {
  const source = String(value ?? "");
  if (!/<[a-z][\s\S]*>/i.test(source)) return source;
  const template = document.createElement("template");
  template.innerHTML = source;
  template.content.querySelectorAll("script,style,iframe,object,embed").forEach(node => node.remove());
  template.content.querySelectorAll("br").forEach(node => node.replaceWith(document.createTextNode("\n")));
  template.content.querySelectorAll("p,div,li,h1,h2,h3,h4,h5,h6,tr,blockquote").forEach(node => node.appendChild(document.createTextNode("\n")));
  return template.content.textContent.replace(/\u00a0/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}

export const ORG_ID = "https://blazium.games/#org";
export const DOCS_ORIGIN = "https://docs.blazium.games";

const SAME_AS = [
  "https://x.com/BlaziumGames",
  "https://github.com/blazium-games",
  "https://youtube.com/@blazium",
  "https://blazium.app/chat",
];

export function jsonLdText(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}

function organization() {
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: "Blazium Games",
    url: "https://blazium.games/",
    logo: "https://blazium.games/icon-512.png",
    sameAs: SAME_AS,
  };
}

function website() {
  return {
    "@type": "WebSite",
    "@id": `${DOCS_ORIGIN}/#site`,
    name: "Blazium Games Docs",
    url: `${DOCS_ORIGIN}/`,
    publisher: { "@id": ORG_ID },
  };
}

export function cleanPath(permalink) {
  const path = String(permalink || "/");
  const withSlash = path.startsWith("/") ? path : `/${path}`;
  return withSlash.length > 1 ? withSlash.replace(/\/+$/, "") : withSlash;
}

function absolute(path) {
  if (!path) return `${DOCS_ORIGIN}/`;
  if (String(path).startsWith("http")) return String(path).replace(/\/+$/, "") || path;
  return `${DOCS_ORIGIN}${cleanPath(path)}`;
}

function modified(value) {
  if (!value) return undefined;
  const date = typeof value === "number" ? new Date(value) : new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return date.toISOString();
}

// Docusaurus serves docs/mcp/index.md at /docs/mcp. Markdown twins keep
// the source path, including /index, regardless of the public HTML slug.
export function markdownUrl(permalink, source) {
  const file = source?.replaceAll("\\", "/").replace(/^@site\//, "");
  return file?.startsWith("docs/") && file.endsWith(".md")
    ? new URL(file, DOCS_ORIGIN).href
    : `${DOCS_ORIGIN}${cleanPath(permalink)}.md`;
}

export function docPageGraph({ title, description, permalink, source, lastUpdatedAt, breadcrumbs }) {
  const path = cleanPath(permalink);
  const url = `${DOCS_ORIGIN}${path}`;
  const crumbs = breadcrumbs?.length ? breadcrumbs : [{ label: title, href: path }];
  const article = {
    "@type": "TechArticle",
    "@id": `${url}#article`,
    headline: title,
    description: description || title,
    url,
    encoding: {
      "@type": "MediaObject",
      contentUrl: markdownUrl(permalink, source),
      encodingFormat: "text/markdown",
    },
    publisher: { "@id": ORG_ID },
    isPartOf: { "@id": `${DOCS_ORIGIN}/#site` },
  };
  const when = modified(lastUpdatedAt);
  if (when) article.dateModified = when;
  return {
    "@context": "https://schema.org",
    "@graph": [
      article,
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: crumbs.map((crumb, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: crumb.label || crumb.name || title,
          item: absolute(crumb.href || crumb.item || path),
        })),
      },
      website(),
      organization(),
    ],
  };
}

export function docsHomeGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      website(),
      organization(),
      {
        "@type": "CollectionPage",
        "@id": `${DOCS_ORIGIN}/#webpage`,
        name: "Blazium Games Docs",
        url: `${DOCS_ORIGIN}/`,
        isPartOf: { "@id": `${DOCS_ORIGIN}/#site` },
        publisher: { "@id": ORG_ID },
        mainEntity: { "@id": `${DOCS_ORIGIN}/docs/intro` },
      },
    ],
  };
}

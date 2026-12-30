// Both Docusaurus and html-webpack-plugin use the CommonJS minify API.
// The maintained HTML Minifier is ESM-only and removed the two type flags.
// Keep explicit types when the caller disables redundant attribute removal.
exports.minify = async (html, options = {}) => {
  const { minify } = await import('html-minifier');
  const { sortClassName, removeScriptTypeAttributes, removeStyleLinkTypeAttributes, ...rest } = options;
  return minify(html, { sortClassNames: sortClassName ?? false, ...rest });
};

import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);
for (const consumer of ['@docusaurus/bundler', 'html-webpack-plugin']) {
  test(`${consumer} can minify without changing example text or React boundaries`, async () => {
    const fromPlugin = createRequire(require.resolve(consumer));
    const { minify } = fromPlugin('html-minifier-terser');
    assert.equal(fromPlugin.resolve('html-minifier-terser'), require.resolve('./html-minifier'));
    const html = '<div class="b a">one<!-- --> two</div><pre><code>x  +   y</code></pre>';
    const out = await minify(html, {
      removeComments: false,
      sortClassName: false,
      removeRedundantAttributes: false,
      minifyJS: true,
    });
    assert.equal(out, html);
    assert.equal(await minify('<p> a   b </p>', { collapseWhitespace: true }), '<p>a b</p>');
  });
}

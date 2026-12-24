// @ts-check
// `@type` JSDoc annotations allow editor autocompletion and type checking
// (when paired with `@ts-check`).
// See: https://docusaurus.io/docs/api/docusaurus-config

import fs from 'fs';
import path from 'path';
import {themes as prismThemes} from 'prism-react-renderer';
import {writeDocsArtifacts} from './scripts/lib/docs-corpus.mjs';

const AGENT_INSTRUCTIONS = 'Use this search API to find relevant content across this site with keywords or natural-language queries, instead of crawling individual pages. Results are returned in Markdown.';
const DOCS_SEARCH = 'https://docs.blazium.games/.well-known/search?q={query}';

function agentDocs() {
  return {
    name: 'agent-docs',
    async postBuild({outDir, siteDir}) {
      writeDocsArtifacts(siteDir, outDir);
    },
  };
}

function engineRedirects() {
  return {
    name: 'engine-redirects',
    async postBuild({outDir}) {
      const routes = [
        ['docs/godot', '/docs/engines'],
        ['docs/cursor-plugin', '/docs/connectors#cursor'],
        ['connectors', '/docs/connectors'],
      ];
      for (const [slug, target] of routes) {
        const dir = path.join(outDir, slug);
        const href = JSON.stringify(target);
        const html = '<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=' + target + '"><link rel="canonical" href=' + href + '><a href=' + href + '>Continue to the guide</a><script>location.replace(' + href + ')</script>';
        fs.mkdirSync(dir, {recursive: true});
        fs.writeFileSync(path.join(dir, 'index.html'), html);
        fs.writeFileSync(path.join(outDir, slug + '.html'), html);
      }
    },
  };
}

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Blazium Games Docs',
  tagline: 'Find and play games, publish your first build, or connect your tools to Blazium Games.',
  favicon: 'img/logo.svg',

  future: {
    v4: true,
  },

  url: 'https://docs.blazium.games',
  baseUrl: '/',

  organizationName: 'blazium-games',
  projectName: 'games_docs',
  trailingSlash: false,

  headTags: [
    {tagName: 'meta', attributes: {name: 'agent:instructions', content: AGENT_INSTRUCTIONS}},
    {tagName: 'meta', attributes: {name: 'agent:endpoint', content: DOCS_SEARCH}},
    {tagName: 'meta', attributes: {name: 'agent:method', content: 'GET'}},
    {tagName: 'meta', attributes: {name: 'agent:documentation', content: 'https://docs.blazium.games/docs/discovery'}},
    {tagName: 'link', attributes: {rel: 'search', type: 'text/markdown', href: DOCS_SEARCH}},
    {tagName: 'link', attributes: {rel: 'mcp', href: 'https://mcp.blazium.games/developer/server-card'}},
    {tagName: 'link', attributes: {rel: 'ai-catalog', type: 'application/ai-catalog+json', href: 'https://blazium.games/.well-known/ai-catalog.json'}},
    {tagName: 'link', attributes: {rel: 'alternate', type: 'application/mcp-server-card+json', href: 'https://mcp.blazium.games/developer/server-card', title: 'Blazium Games MCP server'}},
    {tagName: 'link', attributes: {rel: 'alternate', type: 'application/mcp-server-card+json', href: 'https://mcp.blazium.games/player/server-card', title: 'Blazium Games player MCP server'}},
  ],

  onBrokenLinks: 'throw',

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          sidebarPath: './sidebars.js',
          editUrl: undefined,
          showLastUpdateTime: true,
        },
        blog: false,
        sitemap: {
          lastmod: 'date',
          changefreq: null,
          priority: null,
        },
        theme: {
          customCss: './src/css/custom.css',
        },
      }),
    ],
  ],

  plugins: [engineRedirects, agentDocs],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      image: 'https://blazium.games/og/default.png',
      metadata: [
        {name: 'twitter:card', content: 'summary_large_image'},
        {property: 'og:image:width', content: '1200'},
        {property: 'og:image:height', content: '630'},
        {property: 'og:image:type', content: 'image/png'},
        {name: 'robots', content: 'max-image-preview:large'},
      ],
      colorMode: {
        respectPrefersColorScheme: true,
      },
      navbar: {
        title: 'Blazium Games',
        logo: {
          alt: 'Blazium Games logo',
          src: 'img/logo.svg',
          srcDark: 'img/logo-white.svg',
        },
        items: [
          {
            type: 'docSidebar',
            sidebarId: 'sidebar',
            position: 'left',
            label: 'Docs',
          },
          {to: '/docs/mcp', label: 'MCP', position: 'left'},
          {to: '/docs/connectors', label: 'Connectors', position: 'left'},
          {
            href: 'https://github.com/blazium-games/games_docs',
            label: 'GitHub',
            position: 'right',
          },
          {
            href: 'https://blazium.games',
            label: 'blazium.games',
            position: 'right',
          },
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {
            title: 'Docs',
            items: [
              {label: 'Introduction', to: '/docs/intro'},
              {label: 'Deploy builds', to: '/docs/deploy'},
              {label: 'Crash reporting', to: '/docs/crash-reporting'},
              {label: 'Anticheat', to: '/docs/anticheat'},
              {label: 'Linked accounts', to: '/docs/linked-accounts'},
              {label: 'Graphical Assets Guidelines', to: '/docs/graphical_assets_guidelines'},
            ],
          },
          {
            title: 'Teaching',
            items: [
              {label: 'Set up a class', to: '/docs/schools#set-up-a-class-for-a-new-term'},
              {label: 'Join as a student', to: '/docs/class-enrollment#join-as-a-student'},
              {label: 'Campus network guide', to: '/docs/campus-network'},
            ],
          },
          {
            title: 'MCP',
            items: [
              {label: 'Connect', to: '/docs/mcp'},
              {label: 'Access and keys', to: '/docs/mcp/access-and-keys'},
              {label: 'OAuth and discovery', to: '/docs/mcp/oauth'},
              {label: 'Reference', to: '/docs/mcp/reference'},
              {label: 'Player MCP', to: '/docs/mcp/player'},
              {label: 'Versioning', to: '/docs/mcp/versioning'},
              {label: 'Connectors', to: '/docs/connectors'},
            ],
          },
          {
            title: 'Legal',
            items: [
              {label: 'Terms of Service', to: '/docs/legal/terms-of-service'},
              {label: 'Privacy Policy', href: 'https://blazium.games/privacy-policy'},
              {label: 'Permissions', to: '/docs/legal/permissions'},
              {label: 'GitHub API disclosure', to: '/docs/legal/github-api-disclosure'},
              {label: 'X API disclosure', to: '/docs/legal/x-api-disclosure'},
              {label: 'Discord API disclosure', to: '/docs/legal/discord-api-disclosure'},
              {label: 'Subprocessors', to: '/docs/legal/subprocessors'},
            ],
          },
          {
            title: 'Community',
            items: [
              {label: 'Support', href: 'https://blazium.games/support'},
              {label: 'Report a bug', href: 'https://github.com/blazium-games/support/issues'},
              {label: 'Status', href: 'https://status.blazium.games'},
              {label: 'Discord', href: 'https://blazium.app/chat'},
              {label: 'Twitter', href: 'https://x.com/BlaziumGames'},
              {label: 'GitHub', href: 'https://github.com/blazium-games/games_docs'},
            ],
          },
        ],
        copyright: `Copyright © ${new Date().getFullYear()} Divine Games, Inc. Built with Docusaurus.`,
      },
      prism: {
        theme: prismThemes.github,
        darkTheme: prismThemes.dracula,
      },
    }),
};

export default config;

import React from 'react';
import Head from '@docusaurus/Head';
import {PageMetadata} from '@docusaurus/theme-common';
import {useDoc, useSidebarBreadcrumbs} from '@docusaurus/plugin-content-docs/client';
import {markdownUrl, docPageGraph, jsonLdText} from '@site/src/docsJsonLd';

export default function DocItemMetadata() {
  const {metadata, frontMatter, assets} = useDoc();
  const breadcrumbs = useSidebarBreadcrumbs();
  const graph = docPageGraph({
    title: metadata.title,
    description: metadata.description,
    permalink: metadata.permalink,
    source: metadata.source,
    lastUpdatedAt: metadata.lastUpdatedAt,
    breadcrumbs,
  });
  return (
    <>
      <PageMetadata
        title={metadata.title}
        description={metadata.description}
        keywords={frontMatter.keywords}
        image={assets.image ?? frontMatter.image}
      />
      <Head>
        <link rel="alternate" type="text/markdown" href={markdownUrl(metadata.permalink, metadata.source)} />
        <script type="application/ld+json">{jsonLdText(graph)}</script>
      </Head>
    </>
  );
}

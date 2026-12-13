import { Text } from '@mantine/core';
import { Fragment } from 'react';
import type { PageData } from '../../../src/api/site.js';
import { ITEM_SEARCH_SLOT } from '../../../src/content/slots.js';
import { formatDate } from '../lib.js';
import { ItemSearch } from './ItemSearch.js';

/** A written page: a guide, or one of the site's own pages. */
export function ArticleBody({ article }: { article: NonNullable<PageData['article']> }) {
  return (
    <article className="article">
      {article.html.split(ITEM_SEARCH_SLOT).map((html, index) => (
        // The page's own parts in order, with the item search wherever a slot divides them.
        <Fragment key={html}>
          {index > 0 && <ItemSearch />}
          {/* biome-ignore lint/security/noDangerouslySetInnerHtml: written in this repository and built by the server. */}
          <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
        </Fragment>
      ))}
      <Text size="sm" c="dimmed" mt="xl">
        Last checked{' '}
        {formatDate(article.updated, { day: 'numeric', month: 'long', year: 'numeric' })}
      </Text>
    </article>
  );
}

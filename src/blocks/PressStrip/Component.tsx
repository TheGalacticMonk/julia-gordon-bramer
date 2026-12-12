import React from 'react'
import { getPayload } from 'payload'
import { unstable_cache } from 'next/cache'

import type { PressQuote, PressStripBlock as PressStripBlockProps } from '@/payload-types'

import config from '@payload-config'
import { SectionHeading } from '@/components/SectionHeading'
import { cn } from '@/utilities/ui'

type Props = PressStripBlockProps & {
  className?: string
}

// Cached like the site/home globals instead of hitting D1 on every homepage view.
// Purely content-driven (no time-relative filter like EventList's "upcoming" cutoff), so the
// 'press-quotes' tag alone is enough — invalidated by PressQuotes' own afterChange/afterDelete
// hooks (src/collections/PressQuotes.ts).
const queryFeaturedQuotes = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'press-quotes',
      depth: 0,
      // Same order as the drag-and-drop list in the CMS. No cap: every quote Julia adds shows.
      sort: '_order',
      pagination: false,
      where: { featured: { equals: true } },
    })
    return result.docs
  },
  ['homepage-featured-press-quotes'],
  { tags: ['press-quotes'] },
)

// Only ever link out to http(s) addresses, whatever was typed into the CMS.
const safeArticleUrl = (value?: string | null): string | null => {
  if (!value) return null
  try {
    const url = new URL(value.trim())
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : null
  } catch {
    return null
  }
}

export const PressStripBlock: React.FC<Props> = async ({
  heading,
  quotes: selectedQuotes,
  className,
}) => {
  let quotes = (selectedQuotes || []).filter(
    (quote): quote is PressQuote => typeof quote === 'object',
  )

  if (quotes.length === 0) {
    quotes = await queryFeaturedQuotes()
  }

  if (quotes.length === 0) return null

  return (
    <div id="press" className={cn('container scroll-mt-24', className)}>
      {heading && <SectionHeading>{heading}</SectionHeading>}
      <ul className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
        {quotes.map((quote) => {
          const href = safeArticleUrl(quote.sourceUrl)
          const text = quote.quote?.trim()
          const headline = quote.headline?.trim()

          const body = (
            <>
              <p className="font-sans text-xs uppercase tracking-wide text-ink-muted">
                {quote.source}
                {quote.context ? ` — ${quote.context}` : ''}
              </p>
              {headline && (
                <p className="press-card-headline mt-2 text-balance font-display text-xl text-ink">
                  {headline}
                </p>
              )}
              {text && (
                <blockquote
                  className={cn(
                    'text-balance font-display text-ink',
                    headline ? 'mt-3 text-base italic' : 'mt-2 text-lg',
                  )}
                >
                  &ldquo;{text}&rdquo;
                </blockquote>
              )}
              {href && (
                <span className="mt-4 inline-block font-sans text-sm font-semibold text-metal">
                  Read the article <span aria-hidden="true">&rarr;</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </span>
              )}
            </>
          )

          return (
            <li key={quote.id} className="pt-4">
              <hr className="ink-rule mb-4" />
              {href ? (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="press-card block"
                >
                  {body}
                </a>
              ) : (
                body
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

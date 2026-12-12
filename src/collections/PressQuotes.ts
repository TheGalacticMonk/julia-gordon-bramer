import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionConfig,
} from 'payload'

import { revalidateTag } from 'next/cache'

import { adminOnlyField } from '../access/editorVisibility'
import { livePreviewFor } from '../utilities/livePreview'
import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'

// The homepage's "In the Press" module (PressStrip/Component.tsx) caches its featured-quotes
// query — this is the only thing that invalidates it, no other page depends on this collection.
const revalidatePressQuotes: CollectionAfterChangeHook = ({ doc, req: { context } }) => {
  if (!context.disableRevalidate) {
    revalidateTag('press-quotes', 'max')
  }
  return doc
}

const revalidatePressQuotesDelete: CollectionAfterDeleteHook = ({ doc, req: { context } }) => {
  if (!context.disableRevalidate) {
    revalidateTag('press-quotes', 'max')
  }
  return doc
}

export const PressQuotes: CollectionConfig = {
  slug: 'press-quotes',
  // Drag-to-reorder in the list, same as Books: the homepage shows the quotes in this order.
  orderable: true,
  defaultSort: '_order',
  labels: {
    singular: 'Press mention',
    plural: 'In the Press',
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  hooks: {
    // The quote column can't be NULL in the database, so a link-only mention stores ''.
    beforeChange: [({ data }) => ({ ...data, quote: data.quote ?? '' })],
    afterChange: [revalidatePressQuotes],
    afterDelete: [revalidatePressQuotesDelete],
  },
  admin: {
    useAsTitle: 'source',
    defaultColumns: ['source', 'headline', 'quote'],
    group: 'Add & edit',
    livePreview: livePreviewFor('/?preview=quotes#press'),
    description:
      'Your press mentions, shown in “In the Press” on your homepage — a quote, a link to an article a publication wrote about you, or both. To add one: click “Create New”, fill in the publication and the link and/or quote, then click Save. To change one, open it and click Save. To remove one, tick its box and click Delete. Drag the ⋮⋮ handle in the list to change the order they appear in.',
    pagination: {
      defaultLimit: 50,
      limits: [25, 50, 100],
    },
    components: {
      beforeList: ['@/components/EnsureOrderableSort'],
    },
  },
  fields: [
    {
      name: 'source',
      type: 'text',
      label: 'Publication',
      required: true,
      admin: {
        description: 'Who it\u2019s from \u2014 e.g. "Riverfront Times" or "CBS Radio"',
      },
    },
    {
      name: 'sourceUrl',
      type: 'text',
      label: 'Link to the article (optional)',
      validate: (value: string | null | undefined) => {
        if (!value?.trim()) return true
        return /^https?:\/\/\S+\.\S+$/i.test(value.trim())
          ? true
          : 'Paste the full web address, starting with https://'
      },
      admin: {
        description:
          'Paste the web address of the article. It then shows on your homepage as a card people can click to read it.',
        placeholder: 'https://',
      },
    },
    {
      name: 'headline',
      type: 'text',
      label: 'Article headline (optional)',
      admin: {
        description: 'The title of the article, as the publication printed it.',
      },
    },
    {
      name: 'quote',
      type: 'textarea',
      label: 'Quote (optional)',
      validate: (
        value: string | null | undefined,
        { siblingData }: { siblingData: { sourceUrl?: string | null } },
      ) =>
        value?.trim() || siblingData?.sourceUrl?.trim()
          ? true
          : 'Add a quote, a link to the article, or both.',
      admin: {
        description: 'Just the words, without quotation marks \u2014 the website adds them.',
      },
    },
    {
      name: 'context',
      type: 'text',
      label: 'Context (optional)',
      admin: {
        description: 'e.g. "2013" or "on Tarot Life Lessons" \u2014 shown in small type under the publication',
      },
    },
    {
      name: 'featured',
      type: 'checkbox',
      label: 'Feature on homepage / Press page',
      // Julia's entries all belong in the homepage strip, so new ones start featured and the
      // checkbox itself is developer-only.
      defaultValue: true,
      admin: { condition: adminOnlyField },
    },
  ],
}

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
    singular: 'Press quote',
    plural: 'In the Press',
  },
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  hooks: {
    afterChange: [revalidatePressQuotes],
    afterDelete: [revalidatePressQuotesDelete],
  },
  admin: {
    useAsTitle: 'source',
    defaultColumns: ['source', 'quote', 'context'],
    group: 'Add & edit',
    livePreview: livePreviewFor('/?preview=quotes#press'),
    description:
      'The quotes shown in “In the Press” on your homepage. To add one: click “Create New”, fill in the quote and who said it, then click Save. To change one, open it and click Save. To remove one, tick its box and click Delete. Drag the ⋮⋮ handle in the list to change the order they appear in.',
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
      name: 'quote',
      type: 'textarea',
      required: true,
      admin: {
        description: 'Just the words, without quotation marks — the website adds them.',
      },
    },
    {
      name: 'source',
      type: 'text',
      required: true,
      admin: {
        description: 'Who said it — e.g. "Riverfront Times" or "CBS Radio"',
      },
    },
    {
      name: 'sourceUrl',
      type: 'text',
      label: 'Link to the original (optional)',
      admin: { condition: adminOnlyField },
    },
    {
      name: 'context',
      type: 'text',
      label: 'Context (optional)',
      admin: {
        description: 'e.g. "on Tarot Life Lessons" — shown in small type under the source',
      },
    },
    {
      name: 'featured',
      type: 'checkbox',
      label: 'Feature on homepage / Press page',
      // Julia's quotes all belong in the homepage strip, so new ones start featured and the
      // checkbox itself is developer-only.
      defaultValue: true,
      admin: { condition: adminOnlyField },
    },
  ],
}

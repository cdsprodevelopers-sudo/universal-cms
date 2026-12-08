
import type { CollectionConfig } from 'payload'

export const SEORevisions: CollectionConfig = {
  slug: 'seo-revisions',

  admin: {
    useAsTitle: 'revisionLabel',
    group: 'SEO',
    defaultColumns: ['revisionLabel', 'page', 'createdAt'],
    description: 'Previous SEO settings saved for each page.',
  },

  access: {
    read: ({ req }) => Boolean(req.user),
    create: ({ req }) => Boolean(req.user),
    update: () => false,
    delete: ({ req }) => Boolean(req.user),
  },

  fields: [
    {
      name: 'revisionLabel',
      type: 'text',
      required: true,
      label: 'Revision',
    },
    {
      name: 'page',
      type: 'relationship',
      relationTo: 'pages',
      required: true,
      label: 'Page',
    },
    {
      name: 'seoSnapshot',
      type: 'json',
      required: true,
      label: 'SEO Settings Snapshot',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'changedBy',
      type: 'relationship',
      relationTo: 'users',
      label: 'Changed By',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'changeSummary',
      type: 'textarea',
      label: 'Change Summary',
      admin: {
        readOnly: true,
      },
    },
  ],
}

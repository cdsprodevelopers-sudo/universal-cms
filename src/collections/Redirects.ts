
import type { CollectionConfig } from 'payload'

export const Redirects: CollectionConfig = {
  slug: 'redirects',

  admin: {
    useAsTitle: 'sourceURL',
    defaultColumns: [
      'sourceURL',
      'targetURL',
      'redirectType',
      'enabled',
    ],
    group: 'SEO',
    description: 'Manage website URL redirects.',
  },

  access: {
    read: ({ req }) => Boolean(req.user),
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },

  fields: [
    {
      name: 'sourceURL',
      type: 'text',
      required: true,
      label: 'Source URL',
      admin: {
        description: 'The old URL that visitors or search engines request.',
      },
    },
    {
      name: 'targetURL',
      type: 'text',
      label: 'Target URL',
      admin: {
        description: 'The destination URL. Not required for 410 redirects.',
        condition: (_, siblingData) =>
          siblingData?.redirectType !== '410',
      },
    },
    {
      name: 'redirectType',
      type: 'select',
      required: true,
      defaultValue: '301',
      label: 'Redirect Type',
      options: [
        { label: '301 - Permanent Redirect', value: '301' },
        { label: '302 - Temporary Redirect', value: '302' },
        { label: '307 - Temporary Redirect (Preserve Method)', value: '307' },
        { label: '308 - Permanent Redirect (Preserve Method)', value: '308' },
        { label: '410 - Content Permanently Gone', value: '410' },
      ],
    },
    {
      name: 'matchType',
      type: 'select',
      required: true,
      defaultValue: 'exact',
      label: 'Matching Type',
      options: [
        { label: 'Exact URL', value: 'exact' },
        { label: 'Regular Expression (Regex)', value: 'regex' },
      ],
    },
    {
      name: 'preserveQuery',
      type: 'checkbox',
      label: 'Preserve Query Parameters',
      defaultValue: true,
      admin: {
        description: 'Keep query parameters such as ?utm_source=google.',
      },
    },
    {
      name: 'priority',
      type: 'number',
      label: 'Priority',
      defaultValue: 0,
      min: 0,
      admin: {
        description: 'Higher priority rules are checked first.',
      },
    },
    {
      name: 'enabled',
      type: 'checkbox',
      label: 'Enable Redirect',
      defaultValue: true,
    },
    {
      name: 'notes',
      type: 'textarea',
      label: 'Comment / Notes',
    },
  ],
}

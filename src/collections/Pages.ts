
import type { CollectionConfig } from 'payload'
import { captureSEORevision } from '../hooks/captureSEORevision'

export const Pages: CollectionConfig = {
  slug: 'pages',

  hooks: {
    afterChange: [captureSEORevision],
  },

  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'status'],
    group: 'Content',
  },

  versions: {
    drafts: true,
  },

  fields: [
    {
      name: 'content',
      type: 'richText',
      admin: {
        hidden: true,
      },
    },

    // BASIC PAGE DETAILS
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Page Title',
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      label: 'Page URL',
    },
    {
      name: 'pageType',
      type: 'select',
      required: true,
      options: [
        { label: 'Homepage', value: 'home' },
        { label: 'About Us', value: 'about' },
        { label: 'Contact Us', value: 'contact' },
        { label: 'Other Page', value: 'other' },
      ],
    },

    // FLEXIBLE PAGE SECTIONS
    {
      name: 'sections',
      type: 'blocks',
      label: 'Page Sections',
      blocks: [
        {
          slug: 'contentSection',
          labels: {
            singular: 'Content Section',
            plural: 'Content Sections',
          },
          fields: [
            {
              name: 'sectionKey',
              type: 'text',
              label: 'Section Identifier',
            },
            {
              name: 'eyebrow',
              type: 'text',
              label: 'Small Heading',
            },
            {
              name: 'heading',
              type: 'text',
              label: 'Main Heading',
            },
            {
              name: 'headingHighlight',
              type: 'text',
              label: 'Highlighted Heading',
            },
            {
              name: 'body',
              type: 'textarea',
              label: 'Paragraph',
            },
            {
              name: 'secondaryBody',
              type: 'textarea',
              label: 'Additional Paragraph',
            },
            {
              name: 'image',
              type: 'upload',
              relationTo: 'media',
              label: 'Section Image',
            },
            {
              name: 'imageURL',
              type: 'text',
              label: 'External Image URL',
            },
            {
              name: 'imageAlt',
              type: 'text',
              label: 'Image Alternative Text',
            },
            {
              name: 'items',
              type: 'array',
              label: 'Features, Services or Cards',
              fields: [
                {
                  name: 'icon',
                  type: 'text',
                  label: 'Icon Class',
                },
                {
                  name: 'title',
                  type: 'text',
                  label: 'Item Title',
                },
                {
                  name: 'description',
                  type: 'textarea',
                  label: 'Item Description',
                },
                {
                  name: 'linkLabel',
                  type: 'text',
                  label: 'Link Text',
                },
                {
                  name: 'linkURL',
                  type: 'text',
                  label: 'Link URL',
                },
              ],
            },
            {
              name: 'primaryButtonLabel',
              type: 'text',
              label: 'Primary Button Text',
            },
            {
              name: 'primaryButtonURL',
              type: 'text',
              label: 'Primary Button URL',
            },
            {
              name: 'secondaryButtonLabel',
              type: 'text',
              label: 'Secondary Button Text',
            },
            {
              name: 'secondaryButtonURL',
              type: 'text',
              label: 'Secondary Button URL',
            },
          ],
        },
      ],
    },

    // LEGACY PAGE SETTINGS - PRESERVED
    {
      name: 'pageLayout',
      type: 'select',
      options: [
        { label: 'Default', value: 'default' },
        { label: 'Landing', value: 'landing' },
        { label: 'Full Width', value: 'full-width' },
      ],
      admin: {
        hidden: true,
      },
    },
    {
      name: 'isHomepage',
      type: 'checkbox',
      admin: {
        hidden: true,
      },
    },
    {
      name: 'metaTitle',
      type: 'text',
      admin: {
        hidden: true,
      },
    },
    {
      name: 'metaDescription',
      type: 'textarea',
      admin: {
        hidden: true,
      },
    },
    {
      name: 'metaImage',
      type: 'upload',
      relationTo: 'media',
      admin: {
        hidden: true,
      },
    },
    {
      name: 'metaNoindex',
      type: 'checkbox',
      admin: {
        hidden: true,
      },
    },
    {
      name: 'metaNofollow',
      type: 'checkbox',
      admin: {
        hidden: true,
      },
    },
    {
      name: 'metaExcludeFromSitemap',
      type: 'checkbox',
      admin: {
        hidden: true,
      },
    },

    // CONVERSION TRACKING
    {
      name: 'conversionTracking',
      type: 'group',
      admin: {
        hidden: true,
      },
      fields: [
        {
          name: 'isConversionPage',
          type: 'checkbox',
        },
        {
          name: 'conversionType',
          type: 'select',
          options: [
            { label: 'Lead', value: 'lead' },
            { label: 'Registration', value: 'registration' },
            { label: 'Purchase', value: 'purchase' },
            { label: 'Donation', value: 'donation' },
            { label: 'Newsletter', value: 'newsletter' },
            { label: 'Contact', value: 'contact' },
            { label: 'Custom', value: 'custom' },
          ],
        },
        {
          name: 'conversionValue',
          type: 'number',
        },
      ],
    },

    // PAGE SEO SETTINGS
    {
      name: 'seo',
      type: 'group',
      label: 'SEO Settings',
      fields: [
        // SEARCH APPEARANCE
        {
          name: 'metaTitle',
          type: 'text',
          label: 'SEO Title',
          admin: {
            description:
              'Supports dynamic variables. Recommended length: approximately 50–60 characters.',
          },
        },
        {
          name: 'metaDescription',
          type: 'textarea',
          label: 'Meta Description',
          admin: {
            description:
              'Recommended length: approximately 150–160 characters.',
          },
        },
        {
          name: 'focusKeyword',
          type: 'text',
          label: 'Focus Keyphrase',
        },
        {
          name: 'relatedKeywords',
          type: 'array',
          label: 'Additional Keyphrases',
          fields: [
            {
              name: 'keyword',
              type: 'text',
              required: true,
            },
          ],
        },

        // CANONICAL AND ROBOTS
        {
          name: 'canonicalURL',
          type: 'text',
          label: 'Canonical URL',
        },
        {
          name: 'noIndex',
          type: 'checkbox',
          label: 'No Index',
          defaultValue: false,
        },
        {
          name: 'noFollow',
          type: 'checkbox',
          label: 'No Follow',
          defaultValue: false,
        },
        {
          name: 'noArchive',
          type: 'checkbox',
          label: 'No Archive',
          defaultValue: false,
        },
        {
          name: 'noSnippet',
          type: 'checkbox',
          label: 'No Snippet',
          defaultValue: false,
        },
        {
          name: 'noImageIndex',
          type: 'checkbox',
          label: 'No Image Index',
          defaultValue: false,
        },
        {
          name: 'maxSnippet',
          type: 'number',
          label: 'Maximum Snippet Length',
          min: -1,
          defaultValue: -1,
        },
        {
          name: 'maxVideoPreview',
          type: 'number',
          label: 'Maximum Video Preview',
          min: -1,
          defaultValue: -1,
        },
        {
          name: 'maxImagePreview',
          type: 'select',
          label: 'Maximum Image Preview',
          defaultValue: 'large',
          options: [
            { label: 'None', value: 'none' },
            { label: 'Standard', value: 'standard' },
            { label: 'Large', value: 'large' },
          ],
        },
        {
          name: 'breadcrumbTitle',
          type: 'text',
          label: 'Breadcrumb Title',
        },
        {
          name: 'cornerstoneContent',
          type: 'checkbox',
          label: 'Cornerstone Content',
          defaultValue: false,
        },

        // FACEBOOK / OPEN GRAPH
        {
          name: 'openGraph',
          type: 'group',
          label: 'Facebook / Open Graph',
          fields: [
            {
              name: 'title',
              type: 'text',
              label: 'Social Title',
            },
            {
              name: 'description',
              type: 'textarea',
              label: 'Social Description',
            },
            {
              name: 'image',
              type: 'upload',
              relationTo: 'media',
              label: 'Social Image',
            },
            {
              name: 'videoURL',
              type: 'text',
              label: 'Social Video URL',
            },
            {
              name: 'type',
              type: 'select',
              label: 'Open Graph Type',
              defaultValue: 'website',
              options: [
                { label: 'Website', value: 'website' },
                { label: 'Article', value: 'article' },
              ],
            },
            {
              name: 'articleSection',
              type: 'text',
              label: 'Article Section',
              admin: {
                condition: (_, siblingData) =>
                  siblingData?.type === 'article',
              },
            },
            {
              name: 'articleTags',
              type: 'array',
              label: 'Article Tags',
              admin: {
                condition: (_, siblingData) =>
                  siblingData?.type === 'article',
              },
              fields: [
                {
                  name: 'tag',
                  type: 'text',
                  required: true,
                },
              ],
            },
          ],
        },

        // TWITTER / X
        {
          name: 'twitter',
          type: 'group',
          label: 'Twitter / X',
          fields: [
            {
              name: 'title',
              type: 'text',
              label: 'Twitter Title',
            },
            {
              name: 'description',
              type: 'textarea',
              label: 'Twitter Description',
            },
            {
              name: 'image',
              type: 'upload',
              relationTo: 'media',
              label: 'Twitter Image',
            },
            {
              name: 'card',
              type: 'select',
              label: 'Twitter Card Type',
              defaultValue: 'summary_large_image',
              options: [
                { label: 'Summary', value: 'summary' },
                {
                  label: 'Large Image',
                  value: 'summary_large_image',
                },
              ],
            },
          ],
        },

        // EXISTING SCHEMA MARKUP - PRESERVED
        {
          name: 'schema',
          type: 'group',
          label: 'Schema Markup',
          fields: [
            {
              name: 'type',
              type: 'select',
              label: 'Schema Type',
              defaultValue: 'WebPage',
              options: [
                { label: 'Web Page', value: 'WebPage' },
                { label: 'About Page', value: 'AboutPage' },
                { label: 'Contact Page', value: 'ContactPage' },
                { label: 'Article', value: 'Article' },
                { label: 'Blog Posting', value: 'BlogPosting' },
                { label: 'Organization', value: 'Organization' },
                { label: 'Website', value: 'WebSite' },
                { label: 'Breadcrumb List', value: 'BreadcrumbList' },
                { label: 'Medical Business', value: 'MedicalBusiness' },
                { label: 'Physician', value: 'Physician' },
                { label: 'Local Business', value: 'LocalBusiness' },
                { label: 'Service', value: 'Service' },
                { label: 'FAQ Page', value: 'FAQPage' },
                { label: 'None', value: 'none' },
                { label: 'Custom JSON-LD', value: 'custom' },
              ],
            },
            {
              name: 'customJSONLD',
              type: 'json',
              label: 'Custom JSON-LD',
              admin: {
                description: 'Enter valid JSON-LD structured data.',
                condition: (_, siblingData) =>
                  siblingData?.type === 'custom',
              },
            },
          ],
        },

        // XML SITEMAP SETTINGS
        {
          name: 'sitemap',
          type: 'group',
          label: 'Sitemap Settings',
          fields: [
            {
              name: 'exclude',
              type: 'checkbox',
              label: 'Exclude from XML Sitemap',
              defaultValue: false,
            },
            {
              name: 'priority',
              type: 'number',
              label: 'Sitemap Priority',
              min: 0,
              max: 1,
              admin: {
                description: 'Value between 0.0 and 1.0.',
              },
            },
            {
              name: 'changeFrequency',
              type: 'select',
              label: 'Change Frequency',
              options: [
                { label: 'Always', value: 'always' },
                { label: 'Hourly', value: 'hourly' },
                { label: 'Daily', value: 'daily' },
                { label: 'Weekly', value: 'weekly' },
                { label: 'Monthly', value: 'monthly' },
                { label: 'Yearly', value: 'yearly' },
                { label: 'Never', value: 'never' },
              ],
            },
          ],
        },

        // WORDPRESS-STYLE SCHEMA GENERATOR
        {
          name: 'schemaGenerator',
          type: 'json',
          label: 'Schema Generator',
          defaultValue: {
            schemas: [],
          },
          admin: {
            components: {
              Field:
                '/components/SchemaGenerator/SchemaGeneratorField#SchemaGeneratorField',
            },
          },
        },

        // SEO ANALYSIS DASHBOARD
        {
          name: 'seoAnalysis',
          type: 'ui',
          admin: {
            components: {
              Field: '/components/SEOAnalysis/SEOAnalysis#SEOAnalysis',
            },
          },
        },

      ],
    },

    // PAGE STATUS
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Published', value: 'published' },
      ],
    },
  ],
}

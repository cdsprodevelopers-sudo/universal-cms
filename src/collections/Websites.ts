
import type { CollectionConfig } from 'payload'

export const Websites: CollectionConfig = {
  slug: 'websites',

  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'domain', 'status', 'updatedAt'],
    group: 'Website Management',
  },

  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'Website Name',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      label: 'Website Slug',
      required: true,
      unique: true,
    },
    {
      name: 'domain',
      type: 'text',
      label: 'Website Domain',
      required: true,
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Website Description',
    },

    // CENTRAL WEBSITE SEO SETTINGS
    {
      name: 'seoSettings',
      type: 'group',
      label: 'Website SEO Settings',
      fields: [
        // GENERAL WEBSITE SEO
        {
          name: 'siteTitle',
          type: 'text',
          label: 'Website SEO Title',
        },
        {
          name: 'titleSeparator',
          type: 'select',
          label: 'SEO Title Separator',
          defaultValue: '|',
          options: [
            { label: 'Vertical Bar |', value: '|' },
            { label: 'Hyphen -', value: '-' },
            { label: 'En Dash –', value: '–' },
            { label: 'Colon :', value: ':' },
            { label: 'Bullet •', value: '•' },
          ],
        },
        {
          name: 'defaultMetaDescription',
          type: 'textarea',
          label: 'Default Meta Description',
        },
        {
          name: 'defaultKeywords',
          type: 'text',
          label: 'Default Website Keywords',
        },
        {
          name: 'defaultCanonicalBase',
          type: 'text',
          label: 'Canonical Website URL',
        },

        // WEBSITE BRANDING AND SOCIAL IMAGE
        {
          name: 'logo',
          type: 'upload',
          relationTo: 'media',
          label: 'Organization Logo',
        },
        {
          name: 'defaultSocialImage',
          type: 'upload',
          relationTo: 'media',
          label: 'Default Social Sharing Image',
        },

        // ORGANIZATION INFORMATION
        {
          name: 'organization',
          type: 'group',
          label: 'Organization Information',
          fields: [
            {
              name: 'legalName',
              type: 'text',
              label: 'Legal Business Name',
            },
            {
              name: 'organizationType',
              type: 'select',
              label: 'Organization Type',
              options: [
                { label: 'Organization', value: 'Organization' },
                { label: 'Corporation', value: 'Corporation' },
                { label: 'Local Business', value: 'LocalBusiness' },
                { label: 'Medical Business', value: 'MedicalBusiness' },
                { label: 'Hospital', value: 'Hospital' },
                { label: 'Dentist', value: 'Dentist' },
                { label: 'Physician', value: 'Physician' },
                { label: 'Medical Clinic', value: 'MedicalClinic' },
              ],
            },
            {
              name: 'phone',
              type: 'text',
              label: 'Business Phone',
            },
            {
              name: 'email',
              type: 'text',
              label: 'Business Email',
            },
            {
              name: 'address',
              type: 'group',
              label: 'Business Address',
              fields: [
                { name: 'street', type: 'text', label: 'Street Address' },
                { name: 'city', type: 'text', label: 'City' },
                { name: 'state', type: 'text', label: 'State' },
                { name: 'postalCode', type: 'text', label: 'Postal Code' },
                { name: 'country', type: 'text', label: 'Country' },
              ],
            },
            {
              name: 'latitude',
              type: 'number',
              label: 'Latitude',
            },
            {
              name: 'longitude',
              type: 'number',
              label: 'Longitude',
            },
          ],
        },

        // SOCIAL PROFILES
        {
          name: 'socialProfiles',
          type: 'group',
          label: 'Social Media Profiles',
          fields: [
            { name: 'facebook', type: 'text', label: 'Facebook URL' },
            { name: 'instagram', type: 'text', label: 'Instagram URL' },
            { name: 'linkedin', type: 'text', label: 'LinkedIn URL' },
            { name: 'youtube', type: 'text', label: 'YouTube URL' },
            { name: 'twitter', type: 'text', label: 'Twitter / X URL' },
          ],
        },

        // DEFAULT ROBOTS SETTINGS
        {
          name: 'robots',
          type: 'group',
          label: 'Default Robots Settings',
          fields: [
            {
              name: 'index',
              type: 'checkbox',
              label: 'Allow Search Engines to Index Pages',
              defaultValue: true,
            },
            {
              name: 'follow',
              type: 'checkbox',
              label: 'Allow Search Engines to Follow Links',
              defaultValue: true,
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
          ],
        },

        // XML SITEMAP DEFAULTS
        {
          name: 'sitemap',
          type: 'group',
          label: 'Website Sitemap Settings',
          fields: [
            {
              name: 'enabled',
              type: 'checkbox',
              label: 'Enable XML Sitemap',
              defaultValue: true,
            },
            {
              name: 'includeImages',
              type: 'checkbox',
              label: 'Include Images',
              defaultValue: true,
            },
            {
              name: 'includePages',
              type: 'checkbox',
              label: 'Include Published Pages',
              defaultValue: true,
            },
          ],
        },

        // SEARCH ENGINE VERIFICATION
        {
          name: 'verification',
          type: 'group',
          label: 'Search Engine Verification',
          fields: [
            {
              name: 'google',
              type: 'text',
              label: 'Google Site Verification Code',
            },
            {
              name: 'bing',
              type: 'text',
              label: 'Bing Site Verification Code',
            },
          ],
        },

        // TECHNICAL SEO
        {
          name: 'technical',
          type: 'group',
          label: 'Technical SEO',
          fields: [
            {
              name: 'robotsTxt',
              type: 'textarea',
              label: 'Custom Robots.txt Rules',
            },
            {
              name: 'llmsTxt',
              type: 'textarea',
              label: 'Custom llms.txt Content',
            },
          ],
        },
      ],
    },

    // WEBSITE STATUS
    {
      name: 'status',
      type: 'select',
      label: 'Website Status',
      defaultValue: 'development',
      options: [
        { label: 'Development', value: 'development' },
        { label: 'Active', value: 'active' },
        { label: 'Inactive', value: 'inactive' },
      ],
      required: true,
    },
  ],
}

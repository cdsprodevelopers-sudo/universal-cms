
type SchemaEntry = {
  id?: string
  name?: string
  type?: string
  jsonLD?: string
}

type SchemaGeneratorValue = {
  schemas?: SchemaEntry[]
}

type SchemaPage = {
  id?: string | number
  title?: string | null
  slug?: string | null
  createdAt?: string
  updatedAt?: string
  seo?: {
    metaTitle?: string | null
    metaDescription?: string | null
    canonicalURL?: string | null
    openGraph?: {
      image?: string | number | { url?: string | null } | null
    } | null
    schemaGenerator?: SchemaGeneratorValue | null
  } | null
}

type BreadcrumbItem = {
  '@type': 'ListItem'
  position: number
  name: string
  item: string
}

const SITE_URL = (
  process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
).replace(/\/$/, '')

const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'Website'

function getAbsoluteURL(value?: string | null): string {
  if (!value) return SITE_URL

  try {
    return new URL(value, `${SITE_URL}/`).toString()
  } catch {
    return SITE_URL
  }
}

function getFeaturedImage(page: SchemaPage): string {
  const image = page.seo?.openGraph?.image

  if (typeof image === 'string') {
    return getAbsoluteURL(image)
  }

  if (image && typeof image === 'object' && image.url) {
    return getAbsoluteURL(image.url)
  }

  return ''
}

function getBreadcrumbs(page: SchemaPage): BreadcrumbItem[] {
  const slug = page.slug || ''
  const title = page.title || 'Page'

  const items: BreadcrumbItem[] = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: SITE_URL,
    },
  ]

  if (slug && slug !== 'home') {
    items.push({
      '@type': 'ListItem',
      position: 2,
      name: title,
      item: getAbsoluteURL(`/${slug}`),
    })
  }

  return items
}

function getSmartTags(page: SchemaPage): Record<string, unknown> {
  const permalink =
    page.seo?.canonicalURL ||
    (page.slug === 'home' ? SITE_URL : getAbsoluteURL(`/${page.slug || ''}`))

  return {
    '{{site_url}}': SITE_URL,
    '{{post_title}}': page.title || page.seo?.metaTitle || '',
    '{{permalink}}': getAbsoluteURL(permalink),
    '{{featured_image}}': getFeaturedImage(page),
    '{{date_published}}': page.createdAt || '',
    '{{date_modified}}': page.updatedAt || page.createdAt || '',
    '{{breadcrumbs}}': getBreadcrumbs(page),
    '{{meta_description}}': page.seo?.metaDescription || '',
    '{{site_name}}': SITE_NAME,
  }
}

function replaceSmartTags(
  value: unknown,
  tags: Record<string, unknown>,
): unknown {
  if (typeof value === 'string') {
    if (Object.prototype.hasOwnProperty.call(tags, value)) {
      return tags[value]
    }

    return value.replace(/\{\{[^{}]+\}\}/g, (tag) => {
      const replacement = tags[tag]

      return typeof replacement === 'string' ||
        typeof replacement === 'number'
        ? String(replacement)
        : ''
    })
  }

  if (Array.isArray(value)) {
    return value.map((item) => replaceSmartTags(item, tags))
  }

  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        replaceSmartTags(item, tags),
      ]),
    )
  }

  return value
}

function parseSchema(jsonLD: string): Record<string, unknown> | null {
  try {
    const parsed: unknown = JSON.parse(jsonLD)

    if (
      !parsed ||
      typeof parsed !== 'object' ||
      Array.isArray(parsed)
    ) {
      return null
    }

    const schema = parsed as Record<string, unknown>

    if (!schema['@type'] && !Array.isArray(schema['@graph'])) {
      return null
    }

    return schema
  } catch {
    return null
  }
}

export function generateSchemaGraph(page: SchemaPage): string | null {
  const schemaValue = page.seo?.schemaGenerator
  const schemas = schemaValue?.schemas

  if (!Array.isArray(schemas) || schemas.length === 0) {
    return null
  }

  const tags = getSmartTags(page)

  const graph: Record<string, unknown>[] = []

  for (const entry of schemas) {
    if (typeof entry?.jsonLD !== 'string') continue

    const parsed = parseSchema(entry.jsonLD)

    if (!parsed) continue

    const resolved = replaceSmartTags(parsed, tags) as Record<
      string,
      unknown
    >

    delete resolved['@context']

    if (Array.isArray(resolved['@graph'])) {
      for (const item of resolved['@graph']) {
        if (item && typeof item === 'object' && !Array.isArray(item)) {
          graph.push(item as Record<string, unknown>)
        }
      }
    } else {
      graph.push(resolved)
    }
  }

  if (graph.length === 0) return null

  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': graph,
  })
}

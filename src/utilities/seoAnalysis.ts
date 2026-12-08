
export type SEOSeverity = 'error' | 'warning' | 'success' | 'info'

export type SEORecommendation = {
  severity: SEOSeverity
  title: string
  message: string
  recommendation: string
}

export type SEOCheck = {
  title: string
  passed: boolean
  points: number
  maxPoints: number
  message: string
}

export type SEOCategoryResult = {
  name: string
  score: number
  maxScore: number
  checks: SEOCheck[]
}

export type SEOAnalysisResult = {
  score: number
  maxScore: number
  wordCount: number
  keywordCount: number
  keywordDensity: number
  headingCounts: {
    h1: number
    h2: number
    h3: number
  }
  imageCounts: {
    total: number
    withAlt: number
    missingAlt: number
  }
  categories: SEOCategoryResult[]
  recommendations: SEORecommendation[]
}

type PageData = {
  title?: unknown
  slug?: unknown
  sections?: unknown
  content?: unknown
  seo?: {
    metaTitle?: unknown
    metaDescription?: unknown
    focusKeyword?: unknown
    canonicalURL?: unknown
    noIndex?: unknown
    schemaGenerator?: unknown
  } | null
  [key: string]: unknown
}

const normalize = (value: string) =>
  value.toLowerCase().replace(/\s+/g, ' ').trim()

function countWords(value: string): number {
  return value.trim().split(/\s+/).filter(Boolean).length
}

function countPhrase(text: string, phrase: string): number {
  if (!phrase) return 0

  const escaped = normalize(phrase).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const matches = normalize(text).match(
    new RegExp(`\\b${escaped}\\b`, 'g'),
  )

  return matches?.length ?? 0
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function collectContent(
  value: unknown,
  key = '',
  output: string[] = [],
): string[] {
  const excludedKeys = [
    'url',
    'linkurl',
    'imageurl',
    'canonicalurl',
    'slug',
    'id',
    'sectionkey',
    'icon',
    'jsonld',
    'customjsonld',
    'metatitle',
    'metadescription',
    'focuskeyword',
    'relatedkeywords',
  ]

  if (
    excludedKeys.includes(key.toLowerCase()) ||
    key.toLowerCase() === 'seo'
  ) {
    return output
  }

  if (typeof value === 'string') {
    if (value.trim()) output.push(value.trim())
    return output
  }

  if (Array.isArray(value)) {
    value.forEach((item) => collectContent(item, key, output))
    return output
  }

  if (value && typeof value === 'object') {
    Object.entries(value).forEach(([childKey, childValue]) => {
      collectContent(childValue, childKey, output)
    })
  }

  return output
}

function collectImages(value: unknown): {
  total: number
  withAlt: number
} {
  let total = 0
  let withAlt = 0

  function visit(item: unknown): void {
    if (Array.isArray(item)) {
      item.forEach(visit)
      return
    }

    if (!item || typeof item !== 'object') return

    const record = item as Record<string, unknown>

    const isImage =
      ('alt' in record && ('url' in record || 'filename' in record || 'id' in record)) ||
      ('image' in record && typeof record.image === 'object')

    if (isImage) {
      total += 1
      if (asString(record.alt)) withAlt += 1
    }

    Object.values(record).forEach(visit)
  }

  visit(value)

  return { total, withAlt }
}

function getHeadings(page: PageData) {
  const headings = {
    h1: 1,
    h2: 0,
    h3: 0,
  }

  function visit(value: unknown): void {
    if (Array.isArray(value)) {
      value.forEach(visit)
      return
    }

    if (!value || typeof value !== 'object') return

    const record = value as Record<string, unknown>
    const level = Number(record.level)

    if (asString(record.heading)) {
      if (level === 3) headings.h3 += 1
      else headings.h2 += 1
    }

    Object.values(record).forEach(visit)
  }

  visit(page.sections)
  return headings
}

function getSchemaCount(page: PageData): number {
  const seo = page.seo
  if (!seo || typeof seo !== 'object') return 0

  const generator = seo.schemaGenerator

  if (!generator || typeof generator !== 'object') return 0

  const schemas = (generator as { schemas?: unknown }).schemas
  return Array.isArray(schemas) ? schemas.length : 0
}

function createCheck(
  title: string,
  passed: boolean,
  maxPoints: number,
  message: string,
  points = maxPoints,
): SEOCheck {
  return {
    title,
    passed,
    points: passed ? points : 0,
    maxPoints,
    message,
  }
}

export function analyzePageSEO(
  page: PageData,
): SEOAnalysisResult {
  const seo = page.seo || {}

  const title = asString(page.title)
  const slug = asString(page.slug)
  const metaTitle = asString(seo.metaTitle)
  const metaDescription = asString(seo.metaDescription)
  const keyword = normalize(asString(seo.focusKeyword))
  const canonicalURL = asString(seo.canonicalURL)
  const noIndex = Boolean(seo.noIndex)

  const contentParts = [
    title,
    ...collectContent(page.sections),
    ...collectContent(page.content),
  ]

  const visibleText = contentParts.join(' ')
  const wordCount = countWords(visibleText)
  const keywordCount = countPhrase(visibleText, keyword)

  const keywordDensity =
    wordCount > 0
      ? Number(((keywordCount / wordCount) * 100).toFixed(2))
      : 0

  const headings = getHeadings(page)
  const images = collectImages(page.sections)
  const schemaCount = getSchemaCount(page)

  const contentChecks: SEOCheck[] = [
    createCheck(
      'Focus keyword is configured',
      Boolean(keyword),
      10,
      keyword ? 'Focus keyword is configured.' : 'Add a focus keyword.',
    ),
    createCheck(
      'Focus keyword appears in page title',
      Boolean(keyword) && countPhrase(title, keyword) > 0,
      10,
      'Checks whether the focus keyword appears in the page title.',
    ),
    createCheck(
      'Focus keyword appears in page content',
      Boolean(keyword) && keywordCount > 0,
      10,
      `${keywordCount} occurrence(s) found in the analyzed content.`,
    ),
    createCheck(
      'Focus keyword appears in URL slug',
      Boolean(keyword) &&
        countPhrase(slug.replace(/-/g, ' '), keyword) > 0,
      10,
      'Checks whether the URL slug reflects the focus keyword.',
    ),
    createCheck(
      'Page has substantial content',
      wordCount >= 300,
      10,
      `${wordCount} words found. 300 words is the threshold used by this check.`,
    ),
  ]

  const metadataChecks: SEOCheck[] = [
    createCheck(
      'SEO title is configured',
      Boolean(metaTitle),
      10,
      metaTitle ? 'SEO title is present.' : 'Add an SEO title.',
    ),
    createCheck(
      'SEO title has a recommended length',
      metaTitle.length >= 30 && metaTitle.length <= 60,
      10,
      `${metaTitle.length} characters. Target used by this check: 30–60.`,
    ),
    createCheck(
      'Meta description is configured',
      Boolean(metaDescription),
      10,
      metaDescription
        ? 'Meta description is present.'
        : 'Add a meta description.',
    ),
    createCheck(
      'Meta description has a recommended length',
      metaDescription.length >= 120 && metaDescription.length <= 160,
      10,
      `${metaDescription.length} characters. Target used by this check: 120–160.`,
    ),
    createCheck(
      'Canonical URL is configured',
      Boolean(canonicalURL),
      5,
      canonicalURL ? 'Canonical URL is present.' : 'No canonical URL configured.',
    ),
    createCheck(
      'Page is allowed to be indexed',
      !noIndex,
      5,
      noIndex
        ? 'This page has noindex enabled.'
        : 'Noindex is not enabled.',
    ),
  ]

  const imageChecks: SEOCheck[] = [
    createCheck(
      'Images have alternative text',
      images.total > 0 && images.withAlt === images.total,
      10,
      images.total === 0
        ? 'No images were detected in the analyzed page sections.'
        : `${images.withAlt} of ${images.total} detected images have alt text.`,
      images.total > 0
        ? Math.round((images.withAlt / images.total) * 10)
        : 0,
    ),
  ]

  const structureChecks: SEOCheck[] = [
    createCheck(
      'One main H1 heading is assumed',
      headings.h1 === 1,
      5,
      'The page title is counted as the main H1. Verify the actual frontend markup.',
    ),
    createCheck(
      'Page has section headings',
      headings.h2 > 0,
      5,
      `${headings.h2} H2 and ${headings.h3} H3 headings detected from section data.`,
    ),
  ]

  const schemaChecks: SEOCheck[] = [
    createCheck(
      'Schema is configured',
      schemaCount > 0,
      5,
      `${schemaCount} schema entr${schemaCount === 1 ? 'y' : 'ies'} configured.`,
    ),
  ]

  const categoryDefinitions = [
    { name: 'Content SEO', checks: contentChecks },
    { name: 'Metadata SEO', checks: metadataChecks },
    { name: 'Image SEO', checks: imageChecks },
    { name: 'Content Structure', checks: structureChecks },
    { name: 'Schema SEO', checks: schemaChecks },
  ]

  const categories: SEOCategoryResult[] = categoryDefinitions.map(
    ({ name, checks }) => ({
      name,
      score: checks.reduce((sum, check) => sum + check.points, 0),
      maxScore: checks.reduce((sum, check) => sum + check.maxPoints, 0),
      checks,
    }),
  )

  const maxScore = categories.reduce(
    (sum, category) => sum + category.maxScore,
    0,
  )

  const earnedScore = categories.reduce(
    (sum, category) => sum + category.score,
    0,
  )

  const score =
    maxScore > 0 ? Math.round((earnedScore / maxScore) * 100) : 0

  const recommendations: SEORecommendation[] = []

  for (const category of categories) {
    for (const check of category.checks) {
      if (check.passed) continue

      recommendations.push({
        severity: 'warning',
        title: check.title,
        message: check.message,
        recommendation: `Review the ${category.name} settings and improve this item where relevant.`,
      })
    }
  }

  if (recommendations.length === 0) {
    recommendations.push({
      severity: 'success',
      title: 'No issues found in these checks',
      message: 'All implemented SEO checks passed.',
      recommendation: 'Continue reviewing the page content and search intent.',
    })
  }

  return {
    score,
    maxScore: 100,
    wordCount,
    keywordCount,
    keywordDensity,
    headingCounts: headings,
    imageCounts: {
      total: images.total,
      withAlt: images.withAlt,
      missingAlt: images.total - images.withAlt,
    },
    categories,
    recommendations,
  }
}

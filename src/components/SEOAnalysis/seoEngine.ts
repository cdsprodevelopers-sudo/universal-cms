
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
}

const normalize = (value: string) =>
  value.toLowerCase().replace(/\s+/g, ' ').trim()

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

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

function collectRichText(value: unknown): string[] {
  const output: string[] = []

  function visit(item: unknown): void {
    if (typeof item === 'string') {
      output.push(item)
      return
    }

    if (Array.isArray(item)) {
      item.forEach(visit)
      return
    }

    if (!item || typeof item !== 'object') return

    const record = item as Record<string, unknown>

    if (typeof record.text === 'string') {
      output.push(record.text)
    }

    Object.entries(record).forEach(([key, child]) => {
      if (key !== 'text' && key !== 'id' && key !== 'type') {
        visit(child)
      }
    })
  }

  visit(value)
  return output
}

function getSchemaCount(page: PageData): number {
  const generator = page.seo?.schemaGenerator

  if (!generator || typeof generator !== 'object') return 0

  const schemas = (generator as { schemas?: unknown }).schemas

  return Array.isArray(schemas) ? schemas.length : 0
}

function createCheck(
  title: string,
  passed: boolean,
  maxPoints: number,
  message: string,
): SEOCheck {
  return {
    title,
    passed,
    points: passed ? maxPoints : 0,
    maxPoints,
    message,
  }
}

export function analyzePageSEO(page: PageData): SEOAnalysisResult {
  const seo = page.seo || {}

  const title = asString(page.title)
  const slug = asString(page.slug)
  const metaTitle = asString(seo.metaTitle)
  const metaDescription = asString(seo.metaDescription)
  const keyword = normalize(asString(seo.focusKeyword))
  const canonicalURL = asString(seo.canonicalURL)
  const noIndex = Boolean(seo.noIndex)

  const sections = Array.isArray(page.sections)
    ? page.sections as Record<string, unknown>[]
    : []

  const headings: string[] = []
  const paragraphs: string[] = []
  let imageTotal = 0
  let imageWithAlt = 0

  sections.forEach((section) => {
    const heading = [
      asString(section.heading),
      asString(section.headingHighlight),
    ].filter(Boolean).join(' ')

    if (heading) headings.push(heading)

    const body = asString(section.body)
    const secondaryBody = asString(section.secondaryBody)

    if (body) paragraphs.push(body)
    if (secondaryBody) paragraphs.push(secondaryBody)

    if (Array.isArray(section.items)) {
      section.items.forEach((item) => {
        if (!item || typeof item !== 'object') return

        const record = item as Record<string, unknown>
        const itemTitle = asString(record.title)
        const description = asString(record.description)

        if (itemTitle) paragraphs.push(itemTitle)
        if (description) paragraphs.push(description)
      })
    }

    const hasImage =
      Boolean(section.image) ||
      Boolean(asString(section.imageURL))

    if (hasImage) {
      imageTotal += 1

      if (asString(section.imageAlt)) {
        imageWithAlt += 1
      }
    }
  })

  const richText = collectRichText(page.content)

  const visibleText = [
    title,
    ...headings,
    ...paragraphs,
    ...richText,
  ].join(' ')

  const wordCount = countWords(visibleText)
  const keywordCount = countPhrase(visibleText, keyword)

  const keywordDensity = wordCount > 0
    ? Number(((keywordCount / wordCount) * 100).toFixed(2))
    : 0

  const headingCounts = {
    h1: title ? 1 : 0,
    h2: headings.length,
    h3: 0,
  }

  const missingAlt = imageTotal - imageWithAlt

  const longParagraphs = paragraphs.filter(
    (paragraph) => countWords(paragraph) > 120,
  )

  const h1HasKeyword =
    Boolean(keyword) && countPhrase(title, keyword) > 0

  const h2HasKeyword =
    Boolean(keyword) &&
    headings.some((heading) => countPhrase(heading, keyword) > 0)

  const slugHasKeyword =
    Boolean(keyword) &&
    countPhrase(slug.replace(/-/g, ' '), keyword) > 0

  const schemaCount = getSchemaCount(page)

  const contentChecks: SEOCheck[] = [
    createCheck(
      'Focus keyword is configured',
      Boolean(keyword),
      5,
      keyword ? 'Focus keyword is configured.' : 'Add a focus keyword.',
    ),
    createCheck(
      'Focus keyword appears in the main heading',
      h1HasKeyword,
      5,
      'Checks whether the focus keyword appears in the main heading.',
    ),
    createCheck(
      'Focus keyword appears in section headings',
      h2HasKeyword,
      5,
      'Checks whether a section heading includes the focus keyword.',
    ),
    createCheck(
      'Focus keyword appears in URL slug',
      slugHasKeyword,
      5,
      'Checks whether the URL slug reflects the focus keyword.',
    ),
    createCheck(
      'Page has substantial content',
      wordCount >= 300,
      5,
      `${wordCount} words found. This check uses 300 words as its threshold.`,
    ),
    createCheck(
      'Content has readable paragraphs',
      paragraphs.length > 0 && longParagraphs.length === 0,
      5,
      longParagraphs.length
        ? `${longParagraphs.length} paragraph(s) exceed 120 words.`
        : 'No analyzed paragraphs exceed 120 words.',
    ),
  ]

  const metadataChecks: SEOCheck[] = [
    createCheck(
      'SEO title is configured',
      Boolean(metaTitle),
      5,
      metaTitle ? 'SEO title is present.' : 'Add an SEO title.',
    ),
    createCheck(
      'SEO title has recommended length',
      metaTitle.length >= 30 && metaTitle.length <= 60,
      5,
      `${metaTitle.length} characters. Target: 30–60.`,
    ),
    createCheck(
      'Meta description is configured',
      Boolean(metaDescription),
      5,
      metaDescription ? 'Meta description is present.' : 'Add a meta description.',
    ),
    createCheck(
      'Meta description has recommended length',
      metaDescription.length >= 120 && metaDescription.length <= 160,
      5,
      `${metaDescription.length} characters. Target: 120–160.`,
    ),
    createCheck(
      'Canonical URL is configured',
      Boolean(canonicalURL),
      5,
      canonicalURL ? 'Canonical URL is present.' : 'Add a canonical URL if needed.',
    ),
    createCheck(
      'Page is allowed to be indexed',
      !noIndex,
      5,
      noIndex ? 'Noindex is enabled.' : 'Noindex is not enabled.',
    ),
  ]

  const imageChecks: SEOCheck[] = [
    {
      title: 'Images have alternative text',
      passed: imageTotal > 0 && missingAlt === 0,
      points: imageTotal > 0
        ? Math.round((imageWithAlt / imageTotal) * 15)
        : 0,
      maxPoints: 15,
      message: imageTotal === 0
        ? 'No section images were detected.'
        : `${imageWithAlt} of ${imageTotal} images have alt text.`,
    },
  ]

  const structureChecks: SEOCheck[] = [
    createCheck(
      'Page has one main H1 heading',
      headingCounts.h1 === 1,
      7,
      'The page title is counted as H1. Verify the actual frontend markup.',
    ),
    createCheck(
      'Page has section headings',
      headingCounts.h2 > 0,
      8,
      `${headingCounts.h2} section heading(s) detected.`,
    ),
  ]

  const schemaChecks: SEOCheck[] = [
    createCheck(
      'Schema is configured',
      schemaCount > 0,
      10,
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

  const earnedScore = categories.reduce(
    (sum, category) => sum + category.score,
    0,
  )

  const recommendations: SEORecommendation[] = []

  categories.forEach((category) => {
    category.checks.forEach((check) => {
      if (check.passed) return

      recommendations.push({
        severity: 'warning',
        title: check.title,
        message: check.message,
        recommendation: `Review ${category.name} and improve this item where relevant.`,
      })
    })
  })

  if (missingAlt > 0) {
    recommendations.push({
      severity: 'warning',
      title: 'Some images are missing alt text',
      message: `${missingAlt} image(s) have no alt text.`,
      recommendation: 'Add concise, descriptive alt text to meaningful images.',
    })
  }

  if (keyword && keywordCount === 0) {
    recommendations.push({
      severity: 'warning',
      title: 'Focus keyword not found in content',
      message: 'The focus keyword was not found in analyzed text.',
      recommendation: 'Include the phrase naturally where relevant.',
    })
  }

  if (keywordDensity > 3) {
    recommendations.push({
      severity: 'info',
      title: 'Review keyword density',
      message: `Keyword density is ${keywordDensity}%.`,
      recommendation: 'Check that the keyword is used naturally without repetition.',
    })
  }

  if (recommendations.length === 0) {
    recommendations.push({
      severity: 'success',
      title: 'No major issues detected',
      message: 'All implemented SEO checks passed.',
      recommendation: 'Continue reviewing content for accuracy and usefulness.',
    })
  }

  return {
    score: Math.round(earnedScore),
    maxScore: 100,
    wordCount,
    keywordCount,
    keywordDensity,
    headingCounts,
    imageCounts: {
      total: imageTotal,
      withAlt: imageWithAlt,
      missingAlt,
    },
    categories,
    recommendations,
  }
}


import type { Metadata } from 'next'

type MediaValue =
  | string
  | number
  | {
      url?: string | null
    }
  | null
  | undefined

type PageSEO = {
  metaTitle?: string | null
  metaDescription?: string | null
  canonicalURL?: string | null

  noIndex?: boolean | null
  noFollow?: boolean | null

  openGraph?: {
    title?: string | null
    description?: string | null
    image?: MediaValue
    videoURL?: string | null
    type?: string | null
  } | null

  twitter?: {
    title?: string | null
    description?: string | null
    image?: MediaValue
    card?: string | null
  } | null
}

type PageData = {
  title?: string | null
  slug?: string | null
  seo?: PageSEO | null
}

const SITE_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'

function getAbsoluteURL(value?: string | null): string | undefined {
  if (!value) return undefined

  try {
    return new URL(value, SITE_URL).toString()
  } catch {
    return undefined
  }
}

function getImageURL(image?: MediaValue): string | undefined {
  if (typeof image === 'string') {
    return getAbsoluteURL(image)
  }

  if (image && typeof image === 'object') {
    return getAbsoluteURL(image.url)
  }

  // A numeric value is a Media ID.
  // It cannot provide an image URL without fetching the Media document.
  return undefined
}

export function generatePageMetadata(page: PageData): Metadata {
  const seo = page.seo

  const title = seo?.metaTitle?.trim() || page.title || 'Website'
  const description = seo?.metaDescription?.trim() || ''

  const canonical =
    seo?.canonicalURL ||
    (page.slug === 'home' ? '/' : `/${page.slug || ''}`)

  const ogTitle = seo?.openGraph?.title?.trim() || title

  const ogDescription =
    seo?.openGraph?.description?.trim() || description

  const ogImage = getImageURL(seo?.openGraph?.image)

  const twitterImage =
    getImageURL(seo?.twitter?.image) || ogImage

  const ogType =
    seo?.openGraph?.type === 'article' ? 'article' : 'website'

  const twitterCard =
    seo?.twitter?.card === 'summary'
      ? 'summary'
      : 'summary_large_image'

  const videoURL = getAbsoluteURL(seo?.openGraph?.videoURL)

  return {
    metadataBase: new URL(SITE_URL),

    title,
    description,

    alternates: {
      canonical: getAbsoluteURL(canonical),
    },

    robots: {
      index: !seo?.noIndex,
      follow: !seo?.noFollow,
    },

    openGraph: {
      title: ogTitle,
      description: ogDescription,
      type: ogType,
      url: getAbsoluteURL(canonical),
      ...(ogImage ? { images: [ogImage] } : {}),
      ...(videoURL ? { videos: [videoURL] } : {}),
    },

    twitter: {
      card: twitterCard,
      title: seo?.twitter?.title?.trim() || ogTitle,
      description:
        seo?.twitter?.description?.trim() || ogDescription,
      ...(twitterImage ? { images: [twitterImage] } : {}),
    },
  }
}

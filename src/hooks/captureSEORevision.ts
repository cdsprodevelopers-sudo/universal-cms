
import type { CollectionAfterChangeHook } from 'payload'

export const captureSEORevision: CollectionAfterChangeHook = async ({
  doc,
  previousDoc,
  operation,
  req,
}) => {
  // Only capture revisions when an existing page is updated.
  if (operation !== 'update' || !previousDoc) {
    return doc
  }

  const previousSEO = previousDoc.seo ?? {}
  const currentSEO = doc.seo ?? {}

  // Don't create a revision if SEO settings haven't changed.
  if (JSON.stringify(previousSEO) === JSON.stringify(currentSEO)) {
    return doc
  }

  await req.payload.create({
    collection: 'seo-revisions',
    data: {
      revisionLabel: `SEO Revision - ${new Date().toISOString()}`,
      page: doc.id,
      seoSnapshot: previousSEO,
      ...(req.user?.id ? { changedBy: req.user.id } : {}),
      changeSummary: 'Previous SEO settings saved before the update.',
    },
    req,
  })

  return doc
}

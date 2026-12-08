
import React from 'react'
import { generateSchemaGraph } from '@/utilities/schemaResolver'

type SchemaMarkupProps = {
  page: Parameters<typeof generateSchemaGraph>[0] | null | undefined
}

export default function SchemaMarkup({ page }: SchemaMarkupProps) {
  if (!page) return null

  const schemaGraph = generateSchemaGraph(page)

  if (!schemaGraph) return null

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: schemaGraph.replace(/</g, '\\u003c'),
      }}
    />
  )
}

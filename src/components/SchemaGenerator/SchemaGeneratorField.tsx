
'use client'

import React, { useState } from 'react'
import { useField } from '@payloadcms/ui'

type SchemaEntry = {
  id: string
  name: string
  type: string
  jsonLD: string
}

type SchemaValue = {
  schemas: SchemaEntry[]
}

type Tab = 'templates' | 'ai' | 'custom' | 'validate'

const templates = [
  {
    name: 'Web Page',
    type: 'WebPage',
    jsonLD: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: '{{post_title}}',
      url: '{{permalink}}',
      description: '{{meta_description}}',
    },
  },
  {
    name: 'Article',
    type: 'Article',
    jsonLD: {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: '{{post_title}}',
      url: '{{permalink}}',
      datePublished: '{{date_published}}',
      dateModified: '{{date_modified}}',
      image: '{{featured_image}}',
      author: {
        '@type': 'Organization',
        name: '{{site_name}}',
      },
    },
  },
  {
    name: 'Breadcrumb List',
    type: 'BreadcrumbList',
    jsonLD: {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: '{{site_url}}',
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: '{{post_title}}',
          item: '{{permalink}}',
        },
      ],
    },
  },
  {
    name: 'Medical Web Page',
    type: 'MedicalWebPage',
    jsonLD: {
      '@context': 'https://schema.org',
      '@type': 'MedicalWebPage',
      name: '{{post_title}}',
      url: '{{permalink}}',
      description: '{{meta_description}}',
    },
  },
]

export const SchemaGeneratorField: React.FC<{ path: string }> = ({ path }) => {
  const { value, setValue } = useField<SchemaValue>({ path })

  const [activeTab, setActiveTab] = useState<Tab>('templates')
  const [selectedSchema, setSelectedSchema] = useState<string | null>(null)
  const [validationMessage, setValidationMessage] = useState('')

  const schemas = value?.schemas || []

  const updateSchemas = (nextSchemas: SchemaEntry[]) => {
    setValue({ schemas: nextSchemas })
  }

  const addTemplate = (template: (typeof templates)[number]) => {
    const entry: SchemaEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name: template.name,
      type: template.type,
      jsonLD: JSON.stringify(template.jsonLD, null, 2),
    }

    updateSchemas([...schemas, entry])
    setSelectedSchema(entry.id)
    setActiveTab('custom')
  }

  const currentSchema = schemas.find(
    (schema) => schema.id === selectedSchema,
  )

  const updateCurrentSchema = (changes: Partial<SchemaEntry>) => {
    if (!currentSchema) return

    updateSchemas(
      schemas.map((schema) =>
        schema.id === currentSchema.id
          ? { ...schema, ...changes }
          : schema,
      ),
    )
  }

  const validateSchema = () => {
    if (!currentSchema) {
      setValidationMessage('Select a schema to validate.')
      return
    }

    try {
      const parsed = JSON.parse(currentSchema.jsonLD)

      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        setValidationMessage('Schema must be a JSON object.')
        return
      }

      if (!parsed['@type']) {
        setValidationMessage('Missing required @type property.')
        return
      }

      if (!parsed['@context']) {
        setValidationMessage('Missing @context property.')
        return
      }

      setValidationMessage(
        'JSON syntax and basic JSON-LD structure are valid. Schema.org and Google rich-result eligibility have not yet been verified.',
      )
    } catch {
      setValidationMessage('Invalid JSON. Please check your syntax.')
    }
  }

  const copySchema = async () => {
    if (!currentSchema) return

    try {
      await navigator.clipboard.writeText(currentSchema.jsonLD)
      setValidationMessage('Schema copied successfully.')
    } catch {
      setValidationMessage('Unable to copy. Please copy the JSON manually.')
    }
  }

  const deleteSchema = (id: string) => {
    updateSchemas(schemas.filter((schema) => schema.id !== id))

    if (selectedSchema === id) {
      setSelectedSchema(null)
    }
  }

  return (
    <div className="schema-generator">
      <div className="schema-generator__header">
        <div>
          <h2>Schema Generator</h2>
          <p>Create and manage structured data for this page.</p>
        </div>

        <span className="schema-generator__count">
          {schemas.length} schemas
        </span>
      </div>

      <div className="schema-generator__tabs">
        {(
          [
            ['templates', 'Templates'],
            ['ai', 'AI Schema'],
            ['custom', 'Custom'],
            ['validate', 'Validate'],
          ] as [Tab, string][]
        ).map(([tab, label]) => (
          <button
            key={tab}
            type="button"
            className={activeTab === tab ? 'active' : ''}
            onClick={() => setActiveTab(tab)}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'templates' && (
        <div className="schema-generator__templates">
          <h3>Schema Catalog</h3>

          <div className="schema-generator__template-grid">
            {templates.map((template) => (
              <button
                key={template.type}
                type="button"
                onClick={() => addTemplate(template)}
              >
                <strong>{template.name}</strong>
                <span>+ Add Schema</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'ai' && (
        <div className="schema-generator__panel">
          <h3>AI Schema Generator</h3>
          <p>
            AI generation will be connected to an AI provider in a later
            step. For now, choose a schema template or edit JSON manually.
          </p>
        </div>
      )}

      {activeTab === 'custom' && (
        <div className="schema-generator__panel">
          <h3>Your Schemas</h3>

          {schemas.length === 0 && (
            <p>No schemas added yet. Start with a template.</p>
          )}

          <div className="schema-generator__entries">
            {schemas.map((schema) => (
              <div key={schema.id} className="schema-generator__entry">
                <button
                  type="button"
                  onClick={() => setSelectedSchema(schema.id)}
                  className={selectedSchema === schema.id ? 'active' : ''}
                >
                  {schema.name} ({schema.type})
                </button>

                <button
                  type="button"
                  onClick={() => deleteSchema(schema.id)}
                  aria-label={`Delete ${schema.name}`}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>

          {currentSchema && (
            <div className="schema-generator__editor">
              <label>
                Schema Name
                <input
                  value={currentSchema.name}
                  onChange={(event) =>
                    updateCurrentSchema({ name: event.target.value })
                  }
                />
              </label>

              <label>
                Schema Type
                <input
                  value={currentSchema.type}
                  onChange={(event) =>
                    updateCurrentSchema({ type: event.target.value })
                  }
                />
              </label>

              <label>
                Schema (JSON-LD Format)
                <textarea
                  rows={18}
                  spellCheck={false}
                  value={currentSchema.jsonLD}
                  onChange={(event) =>
                    updateCurrentSchema({ jsonLD: event.target.value })
                  }
                />
              </label>

              <div className="schema-generator__actions">
                <button type="button" onClick={copySchema}>
                  Copy
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('validate')}
                >
                  Validate Schema
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'validate' && (
        <div className="schema-generator__panel">
          <h3>Validate Schema</h3>
          <p>Check JSON syntax and basic JSON-LD structure.</p>

          <button type="button" onClick={validateSchema}>
            Validate Schema
          </button>

          {validationMessage && (
            <p className="schema-generator__validation">
              {validationMessage}
            </p>
          )}

          <a
            href="https://search.google.com/test/rich-results"
            target="_blank"
            rel="noreferrer"
          >
            Test with Google Rich Results Test ↗
          </a>
        </div>
      )}

      {schemas.length > 0 && (
        <div className="schema-generator__saved">
          <strong>Saved in this page's form:</strong>
          {schemas.map((schema) => (
            <span key={schema.id}>{schema.name}</span>
          ))}
        </div>
      )}
    </div>
  )
}

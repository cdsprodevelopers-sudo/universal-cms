
'use client'

import React from 'react'
import { useFormFields } from '@payloadcms/ui'
import { analyzePageSEO } from '@/utilities/seoAnalysis'

export const SEOAnalysis: React.FC = () => {
  const title = useFormFields(([fields]) => fields.title?.value)
  const slug = useFormFields(([fields]) => fields.slug?.value)
  const sections = useFormFields(([fields]) => fields.sections?.value)
  const content = useFormFields(([fields]) => fields.content?.value)

  const metaTitle = useFormFields(
    ([fields]) => fields['seo.metaTitle']?.value,
  )
  const metaDescription = useFormFields(
    ([fields]) => fields['seo.metaDescription']?.value,
  )
  const focusKeyword = useFormFields(
    ([fields]) => fields['seo.focusKeyword']?.value,
  )
  const canonicalURL = useFormFields(
    ([fields]) => fields['seo.canonicalURL']?.value,
  )
  const noIndex = useFormFields(
    ([fields]) => fields['seo.noIndex']?.value,
  )
  const schemaGenerator = useFormFields(
    ([fields]) => fields['seo.schemaGenerator']?.value,
  )

  const page = {
    title,
    slug,
    sections,
    content,
    seo: {
      metaTitle,
      metaDescription,
      focusKeyword,
      canonicalURL,
      noIndex,
      schemaGenerator,
    },
  }

  const analysis = analyzePageSEO(page)

  const scoreColor =
    analysis.score >= 80
      ? '#16a34a'
      : analysis.score >= 50
        ? '#d97706'
        : '#dc2626'

  const severityColor = (severity: string) => {
    switch (severity) {
      case 'error':
        return '#dc2626'
      case 'warning':
        return '#d97706'
      case 'success':
        return '#16a34a'
      default:
        return '#64748b'
    }
  }

  return (
    <div
      style={{
        padding: '20px',
        marginBottom: '24px',
        border: '1px solid var(--theme-elevation-150)',
        borderRadius: '8px',
        background: 'var(--theme-elevation-50)',
      }}
    >
      <h3 style={{ marginTop: 0 }}>SEO Score Analysis</h3>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '20px',
          flexWrap: 'wrap',
        }}
      >
        <div
          style={{
            width: '100px',
            height: '100px',
            flexShrink: 0,
            borderRadius: '50%',
            border: `7px solid ${scoreColor}`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <strong style={{ fontSize: '28px' }}>
            {analysis.score}
          </strong>
          <small>/ 100</small>
        </div>

        <div>
          <strong>
            {analysis.score >= 80
              ? 'Good SEO!'
              : analysis.score >= 50
                ? 'Needs improvement'
                : 'SEO needs attention'}
          </strong>

          <p style={{ margin: '6px 0' }}>
            {analysis.categories.reduce(
              (total, category) =>
                total +
                category.checks.filter((check) => check.passed).length,
              0,
            )}{' '}
            of{' '}
            {analysis.categories.reduce(
              (total, category) => total + category.checks.length,
              0,
            )}{' '}
            checks passed
          </p>

          <small style={{ opacity: 0.7 }}>
            {analysis.wordCount} words analyzed
          </small>
        </div>
      </div>

      <div
        style={{
          marginTop: '20px',
          height: '8px',
          borderRadius: '10px',
          background: 'var(--theme-elevation-150)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${analysis.score}%`,
            height: '100%',
            background: scoreColor,
            transition: 'width 0.2s ease',
          }}
        />
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
          gap: '10px',
          marginTop: '20px',
        }}
      >
        {[
          { label: 'Word count', value: analysis.wordCount },
          { label: 'Keyword uses', value: analysis.keywordCount },
          {
            label: 'Keyword density',
            value: `${analysis.keywordDensity}%`,
          },
          { label: 'H1 headings', value: analysis.headingCounts.h1 },
          { label: 'H2 headings', value: analysis.headingCounts.h2 },
          { label: 'H3 headings', value: analysis.headingCounts.h3 },
          {
            label: 'Images with alt',
            value: `${analysis.imageCounts.withAlt}/${analysis.imageCounts.total}`,
          },
        ].map((metric) => (
          <div
            key={metric.label}
            style={{
              padding: '12px',
              border: '1px solid var(--theme-elevation-150)',
              borderRadius: '6px',
            }}
          >
            <strong style={{ display: 'block', fontSize: '20px' }}>
              {metric.value}
            </strong>
            <small style={{ opacity: 0.7 }}>{metric.label}</small>
          </div>
        ))}
      </div>

      <div style={{ marginTop: '24px' }}>
        <h4>SEO Category Scores</h4>

        {analysis.categories.map((category) => {
          const percentage = Math.round(
            (category.score / category.maxScore) * 100,
          )

          const categoryColor =
            percentage >= 80
              ? '#16a34a'
              : percentage >= 50
                ? '#d97706'
                : '#dc2626'

          return (
            <div
              key={category.name}
              style={{
                padding: '14px 0',
                borderTop: '1px solid var(--theme-elevation-150)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: '8px',
                  gap: '12px',
                }}
              >
                <strong>{category.name}</strong>
                <strong>{percentage}%</strong>
              </div>

              <div
                style={{
                  height: '7px',
                  borderRadius: '10px',
                  background: 'var(--theme-elevation-150)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${percentage}%`,
                    height: '100%',
                    background: categoryColor,
                  }}
                />
              </div>

              {category.checks.map((check) => (
                <div
                  key={check.title}
                  style={{
                    display: 'flex',
                    gap: '9px',
                    alignItems: 'flex-start',
                    paddingTop: '10px',
                    fontSize: '13px',
                  }}
                >
                  <span
                    style={{
                      color: check.passed ? '#16a34a' : '#dc2626',
                    }}
                  >
                    {check.passed ? '✓' : '✕'}
                  </span>

                  <div>
                    <strong>{check.title}</strong>
                    <div style={{ opacity: 0.7, marginTop: '3px' }}>
                      {check.message}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        })}
      </div>

      <div style={{ marginTop: '24px' }}>
        <h4>Recommendations</h4>

        {analysis.recommendations.map((item, index) => (
          <div
            key={`${item.title}-${index}`}
            style={{
              padding: '12px',
              marginBottom: '10px',
              border: '1px solid var(--theme-elevation-150)',
              borderLeft: `4px solid ${severityColor(item.severity)}`,
              borderRadius: '5px',
            }}
          >
            <strong>{item.title}</strong>

            <p style={{ margin: '6px 0', fontSize: '13px' }}>
              {item.message}
            </p>

            <p style={{ margin: 0, fontSize: '13px', opacity: 0.8 }}>
              <strong>How to improve:</strong>{' '}
              {item.recommendation}
            </p>
          </div>
        ))}
      </div>

      <p
        style={{
          fontSize: '12px',
          opacity: 0.7,
          marginBottom: 0,
          marginTop: '20px',
        }}
      >
        This is an on-page SEO guidance score, not a Google ranking
        prediction. Some structural checks are based on Payload content
        rather than a live crawl of the frontend.
      </p>
    </div>
  )
}

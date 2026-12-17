/**
 * Group assignment for the lesson PDF preview split test: 50/50 for a new
 * browser, nothing assigned while a group is forced, the forced group winning
 * over whatever a browser carries, and the preview for guests in the `page1`
 * group only.
 */

import { describe, expect, it } from 'vitest'

import {
  PDF_PREVIEW_FORCED_GROUP,
  assignPdfPreviewGroup,
  resolvePdfPreviewGroup,
  showsPdfPreview,
} from '@/infra/analytics/pdf-preview-split'

describe('assignPdfPreviewGroup', () => {
  it('splits new browsers evenly between page1 and none', () => {
    expect(assignPdfPreviewGroup(null, () => 0)).toBe('page1')
    expect(assignPdfPreviewGroup(null, () => 0.4999)).toBe('page1')
    expect(assignPdfPreviewGroup(null, () => 0.5)).toBe('none')
    expect(assignPdfPreviewGroup(null, () => 0.9999)).toBe('none')
  })

  it('assigns nothing while a group is forced — those browsers are not in the test', () => {
    expect(assignPdfPreviewGroup('page1', () => 0.9)).toBeNull()
    expect(assignPdfPreviewGroup('none', () => 0.1)).toBeNull()
  })

  it('ships with the split running, not a forced group', () => {
    expect(PDF_PREVIEW_FORCED_GROUP).toBeNull()
    expect(['page1', 'none']).toContain(assignPdfPreviewGroup())
  })
})

describe('resolvePdfPreviewGroup', () => {
  it('follows the browser’s stored group', () => {
    expect(resolvePdfPreviewGroup('page1', null)).toBe('page1')
    expect(resolvePdfPreviewGroup('none', null)).toBe('none')
  })

  it('leaves browsers without a valid group out of the test', () => {
    expect(resolvePdfPreviewGroup(null, null)).toBeNull()
    expect(resolvePdfPreviewGroup(undefined, null)).toBeNull()
    expect(resolvePdfPreviewGroup('PAGE1', null)).toBeNull()
    expect(resolvePdfPreviewGroup('signin', null)).toBeNull()
  })

  it('sends everyone to the forced group, grouped or not', () => {
    expect(resolvePdfPreviewGroup('none', 'page1')).toBe('page1')
    expect(resolvePdfPreviewGroup(null, 'none')).toBe('none')
  })
})

describe('showsPdfPreview', () => {
  it('shows page 1 to a guest in the page1 group', () => {
    expect(showsPdfPreview(false, 'page1', null)).toBe(true)
  })

  it('keeps today’s page for the none group and browsers out of the test', () => {
    expect(showsPdfPreview(false, 'none', null)).toBe(false)
    expect(showsPdfPreview(false, null, null)).toBe(false)
    expect(showsPdfPreview(false, 'page1', 'none')).toBe(false)
  })

  it('never applies to a signed-in student', () => {
    expect(showsPdfPreview(true, 'page1', null)).toBe(false)
    expect(showsPdfPreview(true, 'none', 'page1')).toBe(false)
  })
})

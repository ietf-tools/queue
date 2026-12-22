import { describe, expect, it } from 'vitest'
import { finalReviewDraftClusterPathBuilder } from './final-review'

describe('finalReviewDraftClusterPathBuilder', () => {
  it('links a standalone document to its single cluster Final Review page', () => {
    expect(finalReviewDraftClusterPathBuilder(565, true)).toBe('/final-review/C565/')
  })

  it('links a standalone document to every cluster Final Review page', () => {
    const clusters = [565, 566]

    expect(clusters.map(cluster => finalReviewDraftClusterPathBuilder(cluster, true))).toEqual([
      '/final-review/C565/',
      '/final-review/C566/'
    ])
  })

  it('does not create cluster links for an unclustered document', () => {
    const clusters: number[] = []

    expect(clusters.map(cluster => finalReviewDraftClusterPathBuilder(cluster, true))).toEqual([])
  })

  it('keeps documents embedded in a cluster Final Review linked to the general cluster page', () => {
    expect(finalReviewDraftClusterPathBuilder(565, false)).toBe('/clusters/565/')
  })
})

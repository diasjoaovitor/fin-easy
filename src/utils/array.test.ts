import { describe, expect, it } from 'vitest'

import { chunk } from './array'

describe('chunk', () => {
  it('splits the items in chunks of the given size', () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]])
  })

  it('returns no chunk when there are no items', () => {
    expect(chunk([], 500)).toEqual([])
  })
})

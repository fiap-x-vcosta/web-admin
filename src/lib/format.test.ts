import { describe, expect, it } from 'vitest'
import { parseNonNegativeInt, parsePositiveInt } from './format'

describe('format parsers', () => {
  it('accepts positive integers', () => {
    expect(parsePositiveInt('12')).toBe(12)
    expect(parsePositiveInt('0')).toBeNull()
    expect(parsePositiveInt('-1')).toBeNull()
    expect(parsePositiveInt('1.5')).toBeNull()
  })

  it('accepts non-negative integers', () => {
    expect(parseNonNegativeInt('0')).toBe(0)
    expect(parseNonNegativeInt('3')).toBe(3)
    expect(parseNonNegativeInt('-2')).toBeNull()
  })
})

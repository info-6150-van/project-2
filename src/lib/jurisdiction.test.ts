import { describe, expect, it } from 'vitest'
import { courts } from '../data/courts'
import { levelThreshold, recommendCourt, resolveRegionByNames } from './jurisdiction'

/** Looked up by name so the test follows the data file rather than a hard-coded id. */
const fengtai = courts.find((c) => c.name.zh === '北京市丰台区人民法院')

describe('resolveRegionByNames', () => {
  it('resolves a municipality with the implicit city level (北京市 / null / 丰台区)', () => {
    expect(resolveRegionByNames({ province: '北京市', city: null, district: '丰台区' })).toEqual({
      province: '110000',
      city: '110100',
      district: '110106',
    })
  })

  it('tolerates missing 市 / 区 suffixes', () => {
    expect(resolveRegionByNames({ province: '北京', city: null, district: '丰台' })).toEqual({
      province: '110000',
      city: '110100',
      district: '110106',
    })
  })

  it('tolerates whitespace and undefined fields', () => {
    expect(resolveRegionByNames({ province: ' 北京市 ', district: '丰台区 ' })).toEqual({
      province: '110000',
      city: '110100',
      district: '110106',
    })
  })

  it('returns all-empty codes for an unknown province, whatever the other names are', () => {
    const empty = { province: '', city: '', district: '' }
    expect(resolveRegionByNames({ province: '火星市', city: null, district: '丰台区' })).toEqual(empty)
    expect(resolveRegionByNames({ province: null, city: '深圳市', district: '南山区' })).toEqual(empty)
    expect(resolveRegionByNames({})).toEqual(empty)
  })

  it('keeps province and city when the district is unknown', () => {
    expect(resolveRegionByNames({ province: '北京市', city: null, district: '不存在区' })).toEqual({
      province: '110000',
      city: '110100',
      district: '',
    })
  })

  it('resolves a province with several cities by explicit names, suffix-tolerant', () => {
    expect(resolveRegionByNames({ province: '广东省', city: '深圳市', district: '南山区' })).toEqual({
      province: '440000',
      city: '440300',
      district: '440305',
    })
    expect(resolveRegionByNames({ province: '广东', city: '深圳', district: '南山' })).toEqual({
      province: '440000',
      city: '440300',
      district: '440305',
    })
  })

  it('finds the city from the district when the city is missing in a multi-city province', () => {
    expect(resolveRegionByNames({ province: '广东省', city: null, district: '天河区' })).toEqual({
      province: '440000',
      city: '440100',
      district: '440106',
    })
  })
})

describe('recommendCourt', () => {
  it('recommends the Fengtai District court for a Fengtai property of 471,300 yuan', () => {
    expect(fengtai).toBeDefined()
    const rec = recommendCourt('110000', '110100', '110106', 471_300)
    expect(rec.court?.id).toBe(fengtai?.id)
    expect(rec.court?.level).toBe('basic')
    expect(rec.level).toBe('basic')
    expect(rec.reasonKey).toBe('basic')
  })

  it('lists the other courts of the area as alternatives, not the recommendation itself', () => {
    const rec = recommendCourt('110000', '110100', '110106', 471_300)
    expect(rec.alternatives.length).toBeGreaterThan(0)
    expect(rec.alternatives.map((c) => c.id)).not.toContain(rec.court?.id)
  })

  it('moves up to an intermediate court once the amount reaches the province threshold', () => {
    const threshold = levelThreshold('110000')
    expect(recommendCourt('110000', '110100', '110106', threshold - 1).level).toBe('basic')
    const rec = recommendCourt('110000', '110100', '110106', threshold)
    expect(rec.level).toBe('intermediate')
    expect(rec.reasonKey).toBe('intermediate')
    expect(rec.court?.level).toBe('intermediate')
  })
})

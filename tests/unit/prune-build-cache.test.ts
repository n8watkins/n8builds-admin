// After each deploy only the newest two builds' page caches stay in R2
// (scripts/prune-build-cache.mjs). No network: the plan is made from stand-in listings.
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { cacheBucket, parseJsonc, planPrune, uploadedBuild } from '@/scripts/prune-build-cache.mjs'

const obj = (build: string, n: number, day: number, ext = 'cache', size = 100) => ({
  key: `incremental-cache/${build}/${n.toString(16).padStart(64, '0')}.${ext}`,
  size: String(size),
  last_modified: `2026-12-${String(day).padStart(2, '0')}T12:00:00.000Z`,
})

describe('planPrune', () => {
  it('keeps the uploaded build and the newest other one, and removes the rest', () => {
    const plan = planPrune(
      [obj('old-A', 1, 3), obj('old-A', 2, 3, 'fetch'), obj('prev_B', 3, 10), obj('live-C', 4, 11), obj('older-D', 5, 5, 'composable', 250)],
      'live-C'
    )
    expect(plan.kept).toEqual(['live-C', 'prev_B'])
    expect([...plan.removed].sort()).toEqual(['old-A', 'older-D'])
    expect(plan.keys).toHaveLength(3)
    expect(plan.bytes).toBe(450)
    expect(plan.keys.some((k: string) => k.includes('live-C') || k.includes('prev_B'))).toBe(false)
  })

  it('keeps the uploaded build even when older builds have newer entries', () => {
    const plan = planPrune([obj('uploaded', 1, 4), obj('busy', 2, 12), obj('other', 3, 8)], 'uploaded')
    expect(plan.kept).toEqual(['uploaded', 'busy'])
    expect(plan.removed).toEqual(['other'])
  })

  it('has nothing to remove with one or two builds', () => {
    expect(planPrune([obj('live', 1, 1)], 'live').keys).toEqual([])
    expect(planPrune([obj('live', 1, 2), obj('prev', 2, 1)], 'live').keys).toEqual([])
  })

  it('deletes nothing when the uploaded build is not in the bucket', () => {
    expect(() => planPrune([obj('a', 1, 1), obj('b', 2, 2)], 'missing')).toThrow(/not in the bucket/)
  })

  it("deletes nothing when a key is not in OpenNext's layout", () => {
    const stray = { key: 'incremental-cache/notes.txt', size: '1', last_modified: '2026-12-01T00:00:00.000Z' }
    expect(() => planPrune([obj('live', 1, 1), stray], 'live')).toThrow(/unexpected key/)
  })
})

it('finds the cache bucket in wrangler.jsonc', () => {
  const config = parseJsonc(readFileSync('wrangler.jsonc', 'utf8'))
  expect(cacheBucket(config).bucket).toBe('n8builds-admin-opennext-cache')
  expect(cacheBucket(config).accountId).toMatch(/^[0-9a-f]{32}$/)
  expect(() => cacheBucket({ ...config, r2_buckets: [] })).toThrow(/no NEXT_INC_CACHE_R2_BUCKET bucket/)
})

it('reads the uploaded build id from the OpenNext cache folder', () => {
  const dir = mkdtempSync(join(tmpdir(), 'prune-cache-'))
  try {
    mkdirSync(join(dir, '__fetch', 'abc'), { recursive: true })
    mkdirSync(join(dir, 'abc'))
    expect(uploadedBuild(dir)).toBe('abc')
    mkdirSync(join(dir, 'def'))
    expect(() => uploadedBuild(dir)).toThrow(/expected one build folder/)
  } finally {
    rmSync(dir, { recursive: true })
  }
})

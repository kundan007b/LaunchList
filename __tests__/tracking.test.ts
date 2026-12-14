import { describe, it, expect, vi } from 'vitest'
import { applyStatusChange, setListingUrl, applyBacklinkResult, listingsDueForCheck, attentionItems, backlinkSummary, buildBacklinkCsv, buildFollowUpIcs, sanitizeTracking, requestBacklinkChecks, type Tracking } from '../lib/tracking'
import { parseBackup } from '../lib/backup'
import type { BacklinkResult } from '../lib/backlinks'

const now = new Date('2026-12-14T10:00:00Z')
const daysAgo = (n: number) => new Date(now.getTime() - n * 86400000).toISOString()
const result = (over: Partial<BacklinkResult> = {}): BacklinkResult => ({ status: 'live', dofollow: true, rel: [], message: 'Live dofollow link to your site.', checkedAt: now.toISOString(), ...over })
const dirs = [
  { id: 'a', name: 'Alpha', url: 'https://alpha.com', submitUrl: 'https://alpha.com/submit', da: 50, tier: 'giants' },
  { id: 'b', name: 'Beta', url: 'https://beta.com', submitUrl: 'https://beta.com/new', da: 40, tier: 'niche' },
  { id: 'c', name: 'Gamma', url: 'https://gamma.com', submitUrl: 'https://gamma.com/add', da: 30, tier: 'niche' },
]

describe('status timestamps', () => {
  it('records submit and approve times once, and clears them on Todo', () => {
    let t = applyStatusChange({}, 'a', 'submitted', now)
    expect(t.a.submittedAt).toBe(now.toISOString())
    t = applyStatusChange(t, 'a', 'approved', new Date('2026-12-20T00:00:00Z'))
    expect(t.a).toMatchObject({ submittedAt: now.toISOString(), approvedAt: '2026-12-20T00:00:00.000Z' })
    t = applyStatusChange(t, 'a', 'submitted', now)
    expect(t.a.approvedAt).toBeUndefined()
    t = applyStatusChange(t, 'a', 'todo', now)
    expect(t.a.submittedAt).toBeUndefined()
  })

  it('a new listing address drops the old check', () => {
    const t = setListingUrl({ a: { listingUrl: 'https://alpha.com/x', backlink: result(), lastLiveAt: daysAgo(1) } }, 'a', 'https://alpha.com/y')
    expect(t.a).toEqual({ listingUrl: 'https://alpha.com/y' })
    expect(setListingUrl(t, 'a', '').a.listingUrl).toBeUndefined()
  })
})

describe('applying a backlink check', () => {
  it('moves a Submitted card with a live link to Approved', () => {
    const r = applyBacklinkResult({ a: { submittedAt: daysAgo(3), listingUrl: 'u' } }, { a: 'submitted' }, 'a', result(), now)
    expect(r.autoApproved).toBe(true)
    expect(r.statuses.a).toBe('approved')
    expect(r.tracking.a).toMatchObject({ approvedAt: now.toISOString(), lastLiveAt: now.toISOString(), submittedAt: daysAgo(3) })
  })

  it('leaves Rejected and already Approved cards alone, and keeps missing links as Submitted', () => {
    expect(applyBacklinkResult({}, { a: 'rejected' }, 'a', result(), now).statuses.a).toBe('rejected')
    const missing = applyBacklinkResult({}, { a: 'submitted' }, 'a', result({ status: 'missing', dofollow: false }), now)
    expect(missing.statuses.a).toBe('submitted')
    expect(missing.autoApproved).toBe(false)
  })

  it('flags a link that was live and is now gone', () => {
    const r = applyBacklinkResult({ a: { backlink: result(), lastLiveAt: daysAgo(2) } }, { a: 'approved' }, 'a', result({ status: 'missing', dofollow: false }), now)
    expect(r.lost).toBe(true)
    expect(r.tracking.a.lastLiveAt).toBe(daysAgo(2))
  })
})

describe('daily re-checks', () => {
  it('picks listings never checked or checked over a day ago, skipping Rejected', () => {
    const t: Tracking = {
      a: { listingUrl: 'u' },
      b: { listingUrl: 'u', backlink: result({ checkedAt: daysAgo(2) }) },
      c: { listingUrl: 'u', backlink: result({ checkedAt: new Date(now.getTime() - 3600000).toISOString() }) },
      d: { listingUrl: 'u' },
      e: { submittedAt: daysAgo(1) },
    }
    expect(listingsDueForCheck(t, { a: 'submitted', b: 'approved', c: 'approved', d: 'rejected' }, now).sort()).toEqual(['a', 'b'])
  })
})

describe('needs attention', () => {
  it('lists lost links first, then follow-ups, missing addresses, unreadable pages and nofollow links', () => {
    const t: Tracking = {
      a: { submittedAt: daysAgo(20) },
      b: { submittedAt: daysAgo(30), listingUrl: 'u', backlink: result({ status: 'missing', dofollow: false }), lastLiveAt: daysAgo(10) },
      c: { submittedAt: daysAgo(5), listingUrl: 'u', backlink: result({ dofollow: false, message: 'Live, but marked nofollow.' }) },
    }
    const items = attentionItems(dirs, { a: 'submitted', b: 'approved', c: 'approved' }, t, now)
    expect(items.map(i => [i.id, i.kind])).toEqual([['b', 'link-lost'], ['a', 'follow-up'], ['c', 'nofollow']])
    expect(items[1].message).toContain('20 days ago')
  })

  it('asks for the listing address after a few days, and says nothing for fresh or Todo cards', () => {
    expect(attentionItems(dirs, { a: 'approved' }, { a: { submittedAt: daysAgo(4) } }, now).map(i => i.kind)).toEqual(['add-listing-url'])
    expect(attentionItems(dirs, { a: 'submitted' }, { a: { submittedAt: daysAgo(1) } }, now)).toEqual([])
    expect(attentionItems(dirs, {}, { a: { submittedAt: daysAgo(40) } }, now)).toEqual([])
  })

  it('summarises live and dofollow links', () => {
    const s = backlinkSummary(dirs, { a: 'approved', b: 'approved', c: 'submitted' }, {
      a: { listingUrl: 'u', backlink: result() },
      b: { listingUrl: 'u', backlink: result({ dofollow: false }) },
      c: { submittedAt: daysAgo(1) },
    }, now)
    expect(s).toEqual({ submitted: 3, withListingUrl: 2, live: 2, dofollow: 1, needsAttention: 0 })
  })
})

describe('report and reminders', () => {
  it('builds a CSV with quoting and no spreadsheet formulas', () => {
    const csv = buildBacklinkCsv(dirs, { a: 'approved' }, { a: { submittedAt: daysAgo(3), listingUrl: 'https://alpha.com/p', backlink: result({ anchorText: '=HYPERLINK("x")', rel: ['ugc'] }) } })
    const lines = csv.trim().split('\r\n')
    expect(lines).toHaveLength(2)
    expect(lines[0]).toMatch(/^Directory,Tier,DA,Status/)
    expect(lines[1]).toContain('Alpha,giants,50,approved,2026-12-11')
    expect(lines[1]).toContain(`"'=HYPERLINK(""x"")"`)
  })

  it('builds a valid calendar file with one reminder per pending submission', () => {
    const { ics, count } = buildFollowUpIcs(dirs, { a: 'submitted', b: 'submitted', c: 'approved' }, {
      a: { submittedAt: daysAgo(2) },
      b: { submittedAt: daysAgo(30) },
    }, 'Acme, Inc.', now)
    expect(count).toBe(2)
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true)
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true)
    expect(ics).toContain('DTSTART;VALUE=DATE:20261226') // 2 days ago + 14 days
    expect(ics).toContain('DTSTART;VALUE=DATE:20261215') // overdue -> tomorrow
    expect(ics).toContain('SUMMARY:Follow up: Acme\\, Inc. on Alpha')
    for (const line of ics.split('\r\n')) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75)
  })
})

describe('backups', () => {
  it('keep valid tracking and drop anything malformed', () => {
    const ids = new Set(['a', 'b'])
    const t = sanitizeTracking({
      a: { submittedAt: daysAgo(1), listingUrl: 'https://alpha.com/p', backlink: { ...result(), rel: ['nofollow', 5], evil: 1 } },
      b: { listingUrl: 'javascript:alert(1)', submittedAt: 'yesterday' },
      zz: { submittedAt: daysAgo(1) },
    }, ids)
    expect(Object.keys(t)).toEqual(['a'])
    expect(t.a.backlink?.rel).toEqual(['nofollow'])
    expect((t.a.backlink as any).evil).toBeUndefined()
    const r = parseBackup(JSON.stringify({ profile: { name: 'X', url: 'https://x.io' }, statuses: { a: 'approved' }, tracking: { a: { listingUrl: 'https://alpha.com/p' } } }), ids)
    expect('error' in r ? null : r.tracking).toEqual({ a: { listingUrl: 'https://alpha.com/p' } })
    const old = parseBackup(JSON.stringify({ profile: { name: 'X', url: 'https://x.io' }, statuses: {} }), ids)
    expect('error' in old ? null : old.tracking).toEqual({})
  })
})

describe('requestBacklinkChecks', () => {
  it('sends batches and merges results', async () => {
    const fetchImpl = vi.fn(async (_: string, init: any) => {
      const { items } = JSON.parse(init.body)
      return new Response(JSON.stringify({ results: Object.fromEntries(items.map((i: any) => [i.directoryId, result()])) }))
    })
    const items = ['a', 'b', 'c'].map(id => ({ directoryId: id, listingUrl: `https://${id}.com/p` }))
    const r = await requestBacklinkChecks('acme.io', items, 2, fetchImpl as any)
    expect(fetchImpl).toHaveBeenCalledTimes(2)
    expect(Object.keys(r.results)).toEqual(['a', 'b', 'c'])
    expect(r.error).toBeUndefined()
  })

  it('returns the server error and what was checked so far', async () => {
    const fetchImpl = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ results: { a: result() } })))
      .mockResolvedValueOnce(new Response(JSON.stringify({ error: 'Too many checks for now.' }), { status: 429 }))
    const items = ['a', 'b'].map(id => ({ directoryId: id, listingUrl: 'u' }))
    const r = await requestBacklinkChecks('acme.io', items, 1, fetchImpl as any)
    expect(Object.keys(r.results)).toEqual(['a'])
    expect(r.error).toBe('Too many checks for now.')
  })
})

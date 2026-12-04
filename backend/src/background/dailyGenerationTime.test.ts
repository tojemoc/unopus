import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
	getDailyGeneratedDate,
	isoWeekdayForDateString,
	isDailyCloneWeekdayEnabled,
	hasDailyCloneTimePassed,
	isValidDailyCloneTime,
	isValidIanaTimeZone,
	offsetDateString,
	retimeTimestampToDate
} from './dailyGenerationTime.js'

describe('getDailyGeneratedDate', () => {
	it('returns YYYY-MM-DD in Europe/Bratislava for a fixed instant', () => {
		// 2024-06-15 12:00 UTC → Bratislava CEST (UTC+2) = 2024-06-15
		const now = new Date('2024-06-15T12:00:00.000Z')
		assert.equal(getDailyGeneratedDate(now, 'Europe/Bratislava'), '2024-06-15')
	})

	it('uses Bratislava calendar date near UTC midnight (zone ahead of UTC)', () => {
		// 23:30 UTC on day D → Bratislava is already next calendar day in winter? 
		// Winter CET = UTC+1 → 2024-01-15 23:30 UTC = 2024-01-16 00:30 in Bratislava
		const now = new Date('2024-01-15T23:30:00.000Z')
		assert.equal(getDailyGeneratedDate(now, 'Europe/Bratislava'), '2024-01-16')
		assert.notEqual(now.toISOString().slice(0, 10), '2024-01-16')
	})

	it('does not use process-local getFullYear/getMonth/getDate', () => {
		const now = new Date('2024-01-15T23:30:00.000Z')
		assert.equal(getDailyGeneratedDate(now, 'UTC'), '2024-01-15')
		assert.equal(getDailyGeneratedDate(now, 'Europe/Bratislava'), '2024-01-16')
	})
})

describe('hasDailyCloneTimePassed', () => {
	it('is false before the configured wall-clock time', () => {
		// Bratislava CEST UTC+2: 2024-06-15 07:00 local = 05:00 UTC
		const now = new Date('2024-06-15T05:00:00.000Z')
		assert.equal(hasDailyCloneTimePassed(now, '08:00', 'Europe/Bratislava'), false)
	})

	it('is true after the configured wall-clock time (delayed tick)', () => {
		const now = new Date('2024-06-15T07:00:00.000Z') // 09:00 Bratislava
		assert.equal(hasDailyCloneTimePassed(now, '08:00', 'Europe/Bratislava'), true)
	})

	it('is true at exact HH:mm', () => {
		const now = new Date('2024-06-15T06:00:00.000Z') // 08:00 Bratislava
		assert.equal(hasDailyCloneTimePassed(now, '08:00', 'Europe/Bratislava'), true)
	})

	it('spring-forward gap: 02:30 treated as passed once local time is after the gap', () => {
		// EU DST 2024: Europe/Bratislava springs forward 2024-03-31 02:00 → 03:00
		// 02:30 does not exist; at 03:00 local (01:00 UTC) wall clock >= 02:30
		const afterGap = new Date('2024-03-31T01:00:00.000Z') // 03:00 CEST
		assert.equal(hasDailyCloneTimePassed(afterGap, '02:30', 'Europe/Bratislava'), true)
		const beforeGap = new Date('2024-03-31T00:30:00.000Z') // 01:30 CET
		assert.equal(hasDailyCloneTimePassed(beforeGap, '02:30', 'Europe/Bratislava'), false)
	})

	it('fall-back fold: first wall-clock 02:30 occurrence satisfies time-passed', () => {
		// EU DST 2024: Europe/Bratislava falls back 2024-10-27 03:00 → 02:00
		// First 02:30 CEST ≈ 00:30 UTC; second 02:30 CET ≈ 01:30 UTC
		const firstOccurrence = new Date('2024-10-27T00:30:00.000Z')
		assert.equal(
			hasDailyCloneTimePassed(firstOccurrence, '02:30', 'Europe/Bratislava'),
			true
		)
	})
})

describe('settings field validators', () => {
	it('accepts valid HH:mm and rejects invalid dailyCloneTime', () => {
		assert.equal(isValidDailyCloneTime('00:00'), true)
		assert.equal(isValidDailyCloneTime('23:59'), true)
		assert.equal(isValidDailyCloneTime('08:30'), true)
		assert.equal(isValidDailyCloneTime(undefined), true)
		assert.equal(isValidDailyCloneTime(''), true)
		assert.equal(isValidDailyCloneTime('24:00'), false)
		assert.equal(isValidDailyCloneTime('8:30'), false)
		assert.equal(isValidDailyCloneTime('25:00'), false)
		assert.equal(isValidDailyCloneTime('ab:cd'), false)
	})

	it('accepts Europe/Bratislava and rejects bogus timezones', () => {
		assert.equal(isValidIanaTimeZone('Europe/Bratislava'), true)
		assert.equal(isValidIanaTimeZone('UTC'), true)
		assert.equal(isValidIanaTimeZone('Not/AZone'), false)
	})

	it('rejects offset-style zone strings', () => {
		assert.equal(isValidIanaTimeZone('+02:00'), false)
		assert.equal(isValidIanaTimeZone('+0200'), false)
		assert.equal(isValidIanaTimeZone('+02'), false)
		assert.equal(isValidIanaTimeZone('-05:00'), false)
		assert.equal(isValidIanaTimeZone('GMT+2'), false)
	})
})

describe('retimeTimestampToDate', () => {
	const TZ = 'Europe/Bratislava'
	// 2026-06-01 17:30Z = 19:30 CEST
	const SRC_1930 = Date.UTC(2026, 5, 1, 17, 30)

	it('keeps the wall-clock time on an ordinary date', () => {
		const out = retimeTimestampToDate(SRC_1930, '2026-11-07', TZ)
		// 19:30 CET on 2026-11-07 = 18:30Z
		assert.equal(new Date(out).toISOString(), '2026-11-07T18:30:00.000Z')
	})

	it('EU spring transition day (2026-03-29): keeps 19:30 wall time', () => {
		const out = retimeTimestampToDate(SRC_1930, '2026-03-29', TZ)
		// After the jump the zone is CEST (+2), so 19:30 = 17:30Z
		assert.equal(new Date(out).toISOString(), '2026-03-29T17:30:00.000Z')
	})

	it('EU autumn transition day (2026-10-25): keeps 19:30 wall time', () => {
		const out = retimeTimestampToDate(SRC_1930, '2026-10-25', TZ)
		// After the fold the zone is CET (+1), so 19:30 = 18:30Z
		assert.equal(new Date(out).toISOString(), '2026-10-25T18:30:00.000Z')
	})

	it('spring-forward gap: 02:30 target resolves to a valid instant after the gap', () => {
		// source 02:30 CEST = 00:30Z on 2026-06-01
		const src = Date.UTC(2026, 5, 1, 0, 30)
		const out = retimeTimestampToDate(src, '2026-03-29', TZ)
		// 02:30 does not exist (jump 02:00→03:00); lands just past it at 03:30 CEST
		assert.equal(new Date(out).toISOString(), '2026-03-29T01:30:00.000Z')
	})

	it('autumn fold: 02:30 target lands on a valid 02:30 occurrence', () => {
		const src = Date.UTC(2026, 5, 1, 0, 30)
		const out = retimeTimestampToDate(src, '2026-10-25', TZ)
		// resolves to the CET occurrence: 02:30 CET = 01:30Z
		assert.equal(new Date(out).toISOString(), '2026-10-25T01:30:00.000Z')
	})
})

describe('offsetDateString', () => {
	it('shifts within the month', () => {
		assert.equal(offsetDateString('2026-12-02', 1), '2026-12-03')
		assert.equal(offsetDateString('2026-12-02', -1), '2026-12-01')
	})

	it('crosses month and year boundaries', () => {
		assert.equal(offsetDateString('2026-01-01', -1), '2025-12-31')
		assert.equal(offsetDateString('2026-12-31', 2), '2027-01-02')
	})

	it('handles leap years', () => {
		assert.equal(offsetDateString('2024-02-28', 1), '2024-02-29')
		assert.equal(offsetDateString('2024-03-01', -1), '2024-02-29')
		assert.equal(offsetDateString('2026-02-28', 1), '2026-03-01')
	})

	it('zero offset is identity', () => {
		assert.equal(offsetDateString('2026-06-15', 0), '2026-06-15')
	})
})

describe('daily clone weekdays', () => {
	it('uses ISO weekdays for generated calendar dates', () => {
		assert.equal(isoWeekdayForDateString('2024-06-17'), 1) // Monday
		assert.equal(isoWeekdayForDateString('2024-06-23'), 7) // Sunday
	})

	it('defaults to enabled and honors an explicitly empty schedule', () => {
		assert.equal(isDailyCloneWeekdayEnabled('2024-06-22', undefined), true)
		assert.equal(isDailyCloneWeekdayEnabled('2024-06-22', [1, 2, 3, 4, 5]), false)
		assert.equal(isDailyCloneWeekdayEnabled('2024-06-21', [1, 2, 3, 4, 5]), true)
		assert.equal(isDailyCloneWeekdayEnabled('2024-06-21', []), false)
	})
})

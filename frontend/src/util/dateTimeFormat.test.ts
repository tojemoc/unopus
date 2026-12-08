import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { formatDateTime } from './dateTimeFormat.js'

describe('formatDateTime', () => {
	it('formats local time as DD.MM.YYYY, HH:mm:ss', () => {
		assert.equal(formatDateTime(new Date(2026, 1, 12, 19, 30, 0)), '12.02.2026, 19:30:00')
		assert.equal(formatDateTime(new Date(2026, 11, 2, 7, 5, 9)), '02.12.2026, 07:05:09')
	})

	it('returns empty text for invalid timestamps', () => {
		assert.equal(formatDateTime('not a date'), '')
	})
})

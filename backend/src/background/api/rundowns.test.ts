import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { db } from '../db.js'
import type { Rundown } from '../interfaces.js'
import { mutations } from './rundowns.js'

function rundownDocument(id: string): Rundown {
	return {
		id,
		playlistId: null,
		name: 'Test rundown',
		sync: false,
		isTemplate: false,
		payload: {}
	}
}

describe('rundown mediaFolderPath updates', () => {
	it('preserves the override when the property is omitted and clears it when supplied empty', async () => {
		const id = `test-rundown-media-patch-${Date.now()}`
		db.prepare(`INSERT INTO rundowns (id, playlistId, document) VALUES (?, NULL, json(?))`).run(
			id,
			JSON.stringify({ ...rundownDocument(id), mediaFolderPath: '26_PROJEKTY/016_Spravy_360s/0915' })
		)
		try {
			const omitted = await mutations.update(rundownDocument(id))
			assert.equal(omitted.error, undefined)
			assert.equal(omitted.result?.mediaFolderPath, '26_PROJEKTY/016_Spravy_360s/0915')

			const cleared = await mutations.update({ ...rundownDocument(id), mediaFolderPath: '   ' })
			assert.equal(cleared.error, undefined)
			assert.equal(cleared.result?.mediaFolderPath, undefined)
		} finally {
			db.prepare(`DELETE FROM rundowns WHERE id = ?`).run(id)
		}
	})
})

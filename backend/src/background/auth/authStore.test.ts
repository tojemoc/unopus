import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { describe, it } from 'node:test'
import '../db.js'
import { createUser, updateUserProfile } from './authStore.js'

describe('updateUserProfile script row text scale', () => {
	it('persists, validates, and clears the personal scale', () => {
		const user = createUser({
			username: `scale-${randomUUID()}`,
			password: 'test-password',
			displayName: 'Scale Test',
			role: 'viewer'
		})

		const updated = updateUserProfile(user.id, { scriptRowTextScale: 1.5 })
		assert.equal(updated?.scriptRowTextScale, 1.5)

		assert.equal(updateUserProfile(user.id, { scriptRowTextScale: 0.99 }), null)
		assert.equal(updateUserProfile(user.id, { scriptRowTextScale: 2.01 }), null)

		const cleared = updateUserProfile(user.id, { scriptRowTextScale: null })
		assert.equal(cleared?.scriptRowTextScale, null)
	})
})

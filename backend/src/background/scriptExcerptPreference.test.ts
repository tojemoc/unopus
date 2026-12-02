import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { resolveScriptRowTextMode } from './scriptExcerptPreference.js'

describe('resolveScriptRowTextMode', () => {
	it("defaults to 'excerpt' when user and site are unset", () => {
		assert.equal(resolveScriptRowTextMode(undefined, undefined), 'excerpt')
		assert.equal(resolveScriptRowTextMode(null, null), 'excerpt')
	})

	it('uses site setting as default when user has no override', () => {
		assert.equal(resolveScriptRowTextMode(null, true), 'excerpt')
		assert.equal(resolveScriptRowTextMode(undefined, false), 'none')
	})

	it('lets the account mode win over the site default', () => {
		assert.equal(resolveScriptRowTextMode('none', true), 'none')
		assert.equal(resolveScriptRowTextMode('excerpt', false), 'excerpt')
		assert.equal(resolveScriptRowTextMode('full', false), 'full')
		assert.equal(resolveScriptRowTextMode('full', true), 'full')
	})
})

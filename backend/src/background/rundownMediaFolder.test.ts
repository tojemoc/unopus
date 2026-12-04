import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { normalizeRundownMediaFolderPath } from './rundownMediaFolder.js'

describe('normalizeRundownMediaFolderPath', () => {
	it('normalizes separators and strips outer slashes', () => {
		assert.equal(normalizeRundownMediaFolderPath('  foo\\bar/baz/  '), 'foo/bar/baz')
		assert.equal(normalizeRundownMediaFolderPath(''), undefined)
		assert.equal(normalizeRundownMediaFolderPath(null), undefined)
	})

	it('rejects absolute paths and parent traversal', () => {
		assert.throws(() => normalizeRundownMediaFolderPath('/tmp/x'))
		assert.throws(() => normalizeRundownMediaFolderPath('\\\\tmp\\\\x'))
		assert.throws(() => normalizeRundownMediaFolderPath('../x'))
		assert.throws(() => normalizeRundownMediaFolderPath('C:/x'))
	})
})

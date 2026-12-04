import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { suspendBrowserAnchoring } from './stableScroll'

describe('suspendBrowserAnchoring', () => {
	it('restores the original inline value only after overlapping corrections finish', () => {
		const target = { style: { overflowAnchor: 'auto' } } as HTMLElement
		const firstRelease = suspendBrowserAnchoring(target)
		const secondRelease = suspendBrowserAnchoring(target)

		assert.equal(target.style.overflowAnchor, 'none')
		firstRelease()
		firstRelease()
		assert.equal(target.style.overflowAnchor, 'none')
		secondRelease()
		assert.equal(target.style.overflowAnchor, 'auto')
	})
})

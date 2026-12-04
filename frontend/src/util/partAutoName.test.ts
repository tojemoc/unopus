import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { resolvePartAutoName } from './partAutoName'

describe('resolvePartAutoName', () => {
	it('uses the SYN filename without directory or extension', () => {
		assert.deepEqual(
			resolvePartAutoName('syn', 'video', {
				fileName: '26_PROJEKTY/016_Spravy_360s/0915/SYN CLUSTER TARABA.mp4'
			}),
			{ fieldId: 'fileName', name: 'SYN CLUSTER TARABA' }
		)
	})

	it('uses the L3D headline for ILU, SJV, and ŠPORT stories', () => {
		for (const [partType, pieceType] of [
			['ilu', 'l3d-headline'],
			['sjv', 'l3d-sjv'],
			['sport', 'l3d-sport'],
			['syn', 'l3d-sjv'],
			['syn', 'l3d-sport']
		] as const) {
			assert.deepEqual(
				resolvePartAutoName(partType, pieceType, { headline: '  Nadpis  ' }),
				{ fieldId: 'headline', name: 'Nadpis' }
			)
		}
	})

	it('does not rename unrelated pieces or empty fields', () => {
		assert.equal(resolvePartAutoName('syn', 'l3d-syn', { fileName: 'x.mp4' }), null)
		assert.equal(resolvePartAutoName('ilu', 'l3d-headline', { headline: ' ' }), null)
	})
})

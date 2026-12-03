import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { resolveAutoNextForExport, resolveForcedAutoNext } from './forcedAutoNext'
import { type TypeManifest, TypeManifestEntity } from './interfaces'

const m = (
	id: string,
	entityType: TypeManifestEntity,
	extra: Partial<TypeManifest>
): TypeManifest => ({
	id,
	entityType,
	name: id,
	shortName: id,
	colour: '#000',
	payload: [],
	...extra
})

const manifests = [
	m('intro', TypeManifestEntity.Part, { autoNext: true }),
	m('ilu', TypeManifestEntity.Part, {}),
	m('outro', TypeManifestEntity.Piece, { forcesAutoNext: true })
]

describe('resolveForcedAutoNext', () => {
	it('flags part types with autoNext', () => {
		assert.deepEqual(resolveForcedAutoNext(manifests, { partType: 'intro' }, [], 10), {
			forced: true,
			missingDuration: false
		})
	})
	it('flags forcing piece types, ignoring skipped ones', () => {
		assert.equal(
			resolveForcedAutoNext(manifests, { partType: 'ilu' }, [{ pieceType: 'outro' }], 5).forced,
			true
		)
		assert.equal(
			resolveForcedAutoNext(
				manifests,
				{ partType: 'ilu' },
				[{ pieceType: 'outro', skip: true }],
				5
			).forced,
			false
		)
	})
	it('warns on empty/0 duration', () => {
		assert.equal(
			resolveForcedAutoNext(manifests, { partType: 'intro' }, [], 0).missingDuration,
			true
		)
		assert.equal(
			resolveForcedAutoNext(manifests, { partType: 'intro' }, [], undefined).missingDuration,
			true
		)
	})
	it('does not force AUTO for skipped or floated parts', () => {
		for (const excluded of [{ skip: true }, { float: true }, { skip: true, float: true }]) {
			for (const partType of ['intro', 'ilu']) {
				assert.deepEqual(
					resolveForcedAutoNext(
						manifests,
						{ partType, ...excluded },
						[{ pieceType: 'outro' }],
						0
					),
					{ forced: false, missingDuration: false }
				)
			}
		}
	})
	it('does not flag other parts', () => {
		assert.deepEqual(resolveForcedAutoNext(manifests, { partType: 'ilu' }, [], 0), {
			forced: false,
			missingDuration: false
		})
	})
})


describe('resolveAutoNextForExport', () => {
	it('exports AUTO only for toggled SYN or forced Intro/Outro', () => {
		assert.equal(
			resolveAutoNextForExport({ partType: 'syn', durationMode: 'auto', forcedAutoNext: false }),
			true
		)
		assert.equal(
			resolveAutoNextForExport({ partType: 'syn', durationMode: 'manual', forcedAutoNext: false }),
			false
		)
		assert.equal(
			resolveAutoNextForExport({
				partType: 'syn',
				durationMode: 'auto',
				forcedAutoNext: false,
				pieceTypes: ['video', 'l3d-sjv']
			}),
			false
		)
		assert.equal(
			resolveAutoNextForExport({ partType: 'sjv', durationMode: 'auto', forcedAutoNext: false }),
			false
		)
		assert.equal(
			resolveAutoNextForExport({ partType: 'sport', durationMode: 'auto', forcedAutoNext: false }),
			false
		)
		assert.equal(
			resolveAutoNextForExport({ partType: 'intro', durationMode: 'manual', forcedAutoNext: true }),
			true
		)
		assert.equal(
			resolveAutoNextForExport({
				partType: 'intro',
				durationMode: 'auto',
				forcedAutoNext: true,
				skip: true
			}),
			false
		)
	})
})

import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, it } from 'node:test'
import { db } from './db.js'
import {
	getBundledGfxTemplatesRoot,
	getPreviewBaseUrl,
	listRundownMedia,
	pickDurationSecondsFromFfprobeJson,
	resolveGfxTemplateRoots
} from './media.js'
import { readApplicationSettingsSync } from './settingsResolver.js'

function clearSettingsPreviewBaseUrl(): () => void {
	const row = db
		.prepare(`SELECT document FROM settings WHERE id = 'settings'`)
		.get() as { document: string } | undefined
	if (!row) {
		return () => undefined
	}

	const parsed = JSON.parse(row.document) as Record<string, unknown>
	if (!('previewBaseUrl' in parsed)) {
		return () => undefined
	}

	const next = { ...parsed }
	delete next.previewBaseUrl
	db.prepare(`UPDATE settings SET document = json(?) WHERE id = 'settings'`).run(JSON.stringify(next))

	return () => {
		db.prepare(`UPDATE settings SET document = json(?) WHERE id = 'settings'`).run(row.document)
	}
}

describe('getPreviewBaseUrl', () => {
	it('falls back to default when PREVIEW_BASE_URL normalizes to an invalid suffix-only value', () => {
		const restoreSettings = clearSettingsPreviewBaseUrl()
		const previousPreviewBaseUrl = process.env.PREVIEW_BASE_URL
		try {
			process.env.PREVIEW_BASE_URL = '?cache=/'
			assert.equal(readApplicationSettingsSync()?.previewBaseUrl, undefined)
			assert.equal(getPreviewBaseUrl(), '/demo-assets')
		} finally {
			if (previousPreviewBaseUrl === undefined) {
				delete process.env.PREVIEW_BASE_URL
			} else {
				process.env.PREVIEW_BASE_URL = previousPreviewBaseUrl
			}
			restoreSettings()
		}
	})

	it('returns relative preview base URL segments from env', () => {
		const restoreSettings = clearSettingsPreviewBaseUrl()
		const previousPreviewBaseUrl = process.env.PREVIEW_BASE_URL
		try {
			process.env.PREVIEW_BASE_URL = 'gfx/'
			assert.equal(readApplicationSettingsSync()?.previewBaseUrl, undefined)
			assert.equal(getPreviewBaseUrl(), 'gfx')
		} finally {
			if (previousPreviewBaseUrl === undefined) {
				delete process.env.PREVIEW_BASE_URL
			} else {
				process.env.PREVIEW_BASE_URL = previousPreviewBaseUrl
			}
			restoreSettings()
		}
	})

	it('rewrites localhost absolute preview URLs to same-origin /demo-assets', () => {
		const restoreSettings = clearSettingsPreviewBaseUrl()
		const previousPreviewBaseUrl = process.env.PREVIEW_BASE_URL
		try {
			process.env.PREVIEW_BASE_URL = 'http://localhost:3010/demo-assets'
			assert.equal(getPreviewBaseUrl(), '/demo-assets')
			process.env.PREVIEW_BASE_URL = 'http://127.0.0.1:3010/demo-assets/'
			assert.equal(getPreviewBaseUrl(), '/demo-assets')
		} finally {
			if (previousPreviewBaseUrl === undefined) {
				delete process.env.PREVIEW_BASE_URL
			} else {
				process.env.PREVIEW_BASE_URL = previousPreviewBaseUrl
			}
			restoreSettings()
		}
	})
})

/** Temporarily clear settings.ingestMediaRoot so INGEST_MEDIA_ROOT env wins. */
function clearSettingsIngestMediaRoot(): () => void {
	const row = db
		.prepare(`SELECT document FROM settings WHERE id = 'settings'`)
		.get() as { document: string } | undefined
	if (!row) {
		return () => undefined
	}
	const parsed = JSON.parse(row.document) as Record<string, unknown>
	if (!('ingestMediaRoot' in parsed)) {
		return () => undefined
	}
	const next = { ...parsed }
	delete next.ingestMediaRoot
	db.prepare(`UPDATE settings SET document = json(?) WHERE id = 'settings'`).run(JSON.stringify(next))
	return () => {
		db.prepare(`UPDATE settings SET document = json(?) WHERE id = 'settings'`).run(row.document)
	}
}

function formatClipsDayPath(date: Date): string {
	const parts: Record<string, string> = {}
	for (const part of new Intl.DateTimeFormat('en-CA', {
		timeZone: 'Europe/Bratislava',
		year: 'numeric',
		month: '2-digit',
		day: '2-digit'
	}).formatToParts(date)) {
		parts[part.type] = part.value
	}
	return `${parts.year.slice(-2)}_PROJEKTY/016_Spravy_360s/${parts.month}${parts.day}`
}

describe('daily clips folder', () => {
	it('lists clips from <yy>_PROJEKTY/016_Spravy_360s/<MMDD> of the rundown expectedStartTime', async () => {
		const restoreSettings = clearSettingsIngestMediaRoot()
		const ingestRoot = fs.mkdtempSync(path.join(os.tmpdir(), 're-ingest-'))
		const rundownId = `test-rundown-${Date.now()}`
		// 30 Nov 2025, 18:30 local time
		const start = new Date(2025, 10, 30, 18, 30).getTime()
		const day = formatClipsDayPath(new Date(start))
		fs.mkdirSync(path.join(ingestRoot, day), { recursive: true })
		fs.writeFileSync(path.join(ingestRoot, day, 'syn1.mp4'), 'x')
		db.prepare(`INSERT INTO rundowns (id, playlistId, document) VALUES (?, NULL, json(?))`).run(
			rundownId,
			JSON.stringify({ name: 'T', sync: false, isTemplate: false, expectedStartTime: start })
		)
		const previousRoot = process.env.INGEST_MEDIA_ROOT
		process.env.INGEST_MEDIA_ROOT = ingestRoot
		try {
			const listing = await listRundownMedia(rundownId, 'clips')
			assert.equal(listing.folderPath, day)
			assert.deepEqual(
				listing.files.map((f) => f.path),
				[`${day}/syn1.mp4`]
			)
			// Non-clips subdirs (loops/wipes/assets) stay flat.
			const loops = await listRundownMedia(rundownId, 'loops')
			assert.equal(loops.folderPath, 'loops')
		} finally {
			if (previousRoot === undefined) {
				delete process.env.INGEST_MEDIA_ROOT
			} else {
				process.env.INGEST_MEDIA_ROOT = previousRoot
			}
			db.prepare(`DELETE FROM rundowns WHERE id = ?`).run(rundownId)
			fs.rmSync(ingestRoot, { recursive: true, force: true })
			restoreSettings()
		}
	})

	it('falls back to today when the rundown does not exist', async () => {
		const restoreSettings = clearSettingsIngestMediaRoot()
		const ingestRoot = fs.mkdtempSync(path.join(os.tmpdir(), 're-ingest-'))
		const previousRoot = process.env.INGEST_MEDIA_ROOT
		process.env.INGEST_MEDIA_ROOT = ingestRoot
		try {
			const listing = await listRundownMedia('no-such-rundown', 'clips')
			assert.equal(listing.folderPath, formatClipsDayPath(new Date()))
			assert.equal(listing.folderExists, false)
		} finally {
			if (previousRoot === undefined) {
				delete process.env.INGEST_MEDIA_ROOT
			} else {
				process.env.INGEST_MEDIA_ROOT = previousRoot
			}
			fs.rmSync(ingestRoot, { recursive: true, force: true })
			restoreSettings()
		}
	})
})

describe('resolveGfxTemplateRoots', () => {
	it('always includes bundled demo-assets as a fallback root', () => {
		const bundled = getBundledGfxTemplatesRoot()
		const roots = resolveGfxTemplateRoots()
		assert.ok(roots.includes(bundled), `expected bundled root ${bundled} in ${roots.join(', ')}`)
	})
})

describe('pickDurationSecondsFromFfprobeJson', () => {
	it('prefers nb_frames / fps when container duration tags are short', () => {
		assert.equal(
			pickDurationSecondsFromFfprobeJson({
				format: { duration: '12.000000' },
				streams: [
					{
						codec_type: 'video',
						duration: '12.000000',
						nb_frames: '450',
						avg_frame_rate: '25/1'
					},
					{
						codec_type: 'audio',
						duration: '12.000000'
					}
				]
			}),
			18
		)
	})

	it('returns format duration when frames are absent', () => {
		assert.equal(
			pickDurationSecondsFromFfprobeJson({
				format: { duration: '18.04' },
				streams: [{ codec_type: 'video', duration: '18.0' }]
			}),
			18
		)
	})

	it('falls back to r_frame_rate when avg_frame_rate is 0/0', () => {
		assert.equal(
			pickDurationSecondsFromFfprobeJson({
				format: { duration: '12.000000' },
				streams: [
					{
						codec_type: 'video',
						duration: '12.000000',
						nb_frames: '450',
						avg_frame_rate: '0/0',
						r_frame_rate: '25/1'
					}
				]
			}),
			18
		)
	})

	it('ignores frame-derived duration from non-video streams', () => {
		assert.equal(
			pickDurationSecondsFromFfprobeJson({
				format: { duration: '12.000000' },
				streams: [
					{
						codec_type: 'video',
						duration: '12.000000',
						nb_frames: '300',
						avg_frame_rate: '25/1'
					},
					{
						codec_type: 'audio',
						duration: '12.000000',
						// Packet count + bogus rate must not inflate past the video candidate (12s).
						nb_frames: '441000',
						avg_frame_rate: '1/1'
					}
				]
			}),
			12
		)
	})
})

describe('isFfprobeAvailable', () => {
	it('reports whether ffprobe is on PATH', async () => {
		const { isFfprobeAvailable, resetFfprobeAvailabilityCacheForTests } = await import('./media.js')
		resetFfprobeAvailabilityCacheForTests()
		const available = await isFfprobeAvailable()
		assert.equal(typeof available, 'boolean')
		// CI / Docker / this VM ship ffmpeg; local slim checkouts may not.
		if (available) {
			assert.equal(await isFfprobeAvailable(), true)
		}
	})
})

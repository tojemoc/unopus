import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
	buildCasparBridgePreviewUrl,
	buildCasparTemplateDataXml,
	buildQueryPreviewUrl,
	fetchGfxTemplateResolution,
	isSameOriginPreviewBase,
	joinPreviewPath,
	type GfxTemplateResolution
} from '~/lib/gfxPreview'
import { fetchGfxEditorBaseUrl, fetchPreviewBaseUrl } from '~/lib/mediaApi'
import type { Piece, TypeManifest } from '~backend/background/interfaces'
import { resolveSourceEnabled, trimSourceText } from '~/util/sourcePayload'

const GFX_PREVIEW_MESSAGE = 'sofie-gfx-preview'
const GFX_PREVIEW_READY = 'sofie-gfx-preview-ready'

function buildPreviewPayload(payload: Record<string, unknown>): Record<string, unknown> {
	const previewPayload = { ...payload }
	delete previewPayload.sourceEnabled
	delete previewPayload.iluFallback
	delete previewPayload.iluPrerendered

	const sourceText = trimSourceText(payload.source)
	const sourceEnabled = resolveSourceEnabled(payload.sourceEnabled, sourceText)

	if (!sourceEnabled || !sourceText) {
		delete previewPayload.source
	}

	return previewPayload
}

function buildLegacyPreviewUrl(
	baseUrl: string,
	template: string,
	payload: Record<string, unknown>
): string {
	return buildQueryPreviewUrl(baseUrl, template, payload)
}

function formatQueryString(payload: Record<string, unknown>): string {
	const params = new URLSearchParams()
	for (const [key, value] of Object.entries(payload)) {
		if (value === undefined || value === null || value === '') {
			continue
		}
		params.set(key, String(value))
	}
	const query = params.toString()
	return query ? `?${query}` : ''
}

function buildResolvedPreviewUrl(
	baseUrl: string,
	template: string,
	resolution: GfxTemplateResolution,
	payload: Record<string, unknown>
): string {
	if (resolution.mode === 'caspar' && isSameOriginPreviewBase(baseUrl)) {
		return buildCasparBridgePreviewUrl(baseUrl, resolution.relativePath)
	}
	if (resolution.mode === 'query') {
		return joinPreviewPath(baseUrl, resolution.relativePath) + formatQueryString(payload)
	}
	return buildLegacyPreviewUrl(baseUrl, template, payload)
}

export function GfxPreview({
	piece,
	manifest,
	payload
}: {
	piece: Piece
	manifest: TypeManifest | undefined
	payload: Record<string, unknown>
}) {
	const [previewBaseUrl, setPreviewBaseUrl] = useState<string | null>(null)
	const [editorBaseUrl, setEditorBaseUrl] = useState<string | null>(null)
	const [mode, setMode] = useState<'preview' | 'editor'>('preview')
	const [resolution, setResolution] = useState<GfxTemplateResolution | null | undefined>(undefined)
	const [error, setError] = useState<string | null>(null)
	const [frameFailed, setFrameFailed] = useState(false)
	const [bridgeReady, setBridgeReady] = useState(false)
	const iframeRef = useRef<HTMLIFrameElement>(null)

	const template = manifest?.previewTemplate
	const previewPayload = useMemo(() => buildPreviewPayload(payload), [payload])

	useEffect(() => {
		if (!template) {
			return
		}
		let cancelled = false
		fetchPreviewBaseUrl()
			.then((url) => {
				if (!cancelled) {
					setPreviewBaseUrl(url)
				}
			})
			.catch((e) => {
				if (!cancelled) {
					setError((e as Error).message)
				}
			})
		fetchGfxEditorBaseUrl()
			.then((url) => {
				if (!cancelled) {
					setEditorBaseUrl(url)
				}
			})
			.catch(() => undefined)
		return () => {
			cancelled = true
		}
	}, [template])

	useEffect(() => {
		if (!template) {
			return
		}
		let cancelled = false
		setResolution(undefined)
		fetchGfxTemplateResolution(template)
			.then((resolved) => {
				if (!cancelled) {
					setResolution(resolved)
				}
			})
			.catch(() => {
				if (!cancelled) {
					setResolution(null)
				}
			})
		return () => {
			cancelled = true
		}
	}, [template])

	const previewUrl = useMemo(() => {
		if (!previewBaseUrl || !template) {
			return null
		}
		if (resolution === undefined) {
			return null
		}
		if (resolution) {
			return buildResolvedPreviewUrl(previewBaseUrl, template, resolution, previewPayload)
		}
		return buildLegacyPreviewUrl(previewBaseUrl, template, previewPayload)
	}, [previewBaseUrl, template, resolution, previewPayload])

	const usesCasparBridge = Boolean(
		resolution?.mode === 'caspar' && previewBaseUrl && isSameOriginPreviewBase(previewBaseUrl)
	)

	// The demo-assets graphics editor deep-links a template + JSON payload via query params.
	const editorUrl = useMemo(() => {
		if (!editorBaseUrl || !template) {
			return null
		}
		const params = new URLSearchParams({ template })
		params.set('data', JSON.stringify(previewPayload))
		return `${editorBaseUrl}/?${params.toString()}`
	}, [editorBaseUrl, template, previewPayload])

	const postPreviewData = useCallback(() => {
		if (!usesCasparBridge || !bridgeReady) {
			return
		}
		const xml = buildCasparTemplateDataXml(previewPayload)
		iframeRef.current?.contentWindow?.postMessage(
			{
				type: GFX_PREVIEW_MESSAGE,
				xml
			},
			'*'
		)
	}, [usesCasparBridge, bridgeReady, previewPayload])

	useEffect(() => {
		const onMessage = (event: MessageEvent) => {
			if (event.data?.type !== GFX_PREVIEW_READY) {
				return
			}
			if (event.source !== iframeRef.current?.contentWindow) {
				return
			}
			setBridgeReady(true)
		}
		window.addEventListener('message', onMessage)
		return () => window.removeEventListener('message', onMessage)
	}, [])

	useEffect(() => {
		setBridgeReady(false)
		setFrameFailed(false)
	}, [previewUrl])

	useEffect(() => {
		postPreviewData()
	}, [postPreviewData])

	if (!template) {
		return null
	}

	const isEditor = mode === 'editor' && Boolean(editorUrl)
	const frameUrl = isEditor ? editorUrl : previewUrl

	return (
		<div className="gfx-preview mb-3">
			<div className="d-flex align-items-center justify-content-between mb-2">
				<h3 className="mb-0">GFX Preview</h3>
				{editorUrl ? (
					<div className="btn-group btn-group-sm" role="group" aria-label="GFX preview mode">
						<button
							type="button"
							className={`btn btn-outline-secondary${!isEditor ? ' active' : ''}`}
							onClick={() => setMode('preview')}
						>
							Preview
						</button>
						<button
							type="button"
							className={`btn btn-outline-secondary${isEditor ? ' active' : ''}`}
							onClick={() => setMode('editor')}
						>
							Editor
						</button>
					</div>
				) : null}
			</div>
			{error && <div className="text-warning small mb-2">Preview unavailable: {error}</div>}
			{frameFailed && frameUrl ? (
				<div className="text-warning small mb-2">
					Could not load preview at <code>{frameUrl}</code>
				</div>
			) : null}
			{frameUrl ? (
				<div className={`gfx-preview-frame${isEditor ? ' gfx-preview-frame--editor' : ''}`}>
					<iframe
						ref={iframeRef}
						key={frameUrl}
						title={isEditor ? `GFX editor for ${piece.name}` : `GFX preview for ${piece.name}`}
						src={frameUrl}
						onError={() => setFrameFailed(true)}
						style={{
							position: 'absolute',
							inset: 0,
							width: '100%',
							height: '100%',
							border: 'none'
						}}
					/>
				</div>
			) : (
				<div className="text-muted small">Loading preview…</div>
			)}
		</div>
	)
}

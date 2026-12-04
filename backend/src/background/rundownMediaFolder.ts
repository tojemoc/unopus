/**
 * Normalize a per-rundown clips watchfolder override. Paths stay relative to
 * the ingest media root because those same relative paths are sent to Sofie.
 * Returns undefined for the default date-derived folder.
 */
export function normalizeRundownMediaFolderPath(value: unknown): string | undefined {
	if (value === undefined || value === null) return undefined
	if (typeof value !== 'string') {
		throw new Error('mediaFolderPath must be a string')
	}
	const normalized = value.trim().replace(/\\/g, '/').replace(/^\/+/, '').replace(/\/+$/, '')
	if (!normalized) return undefined
	if (/^(?:[a-zA-Z]:)?\//.test(value.trim()) || /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(normalized)) {
		throw new Error('mediaFolderPath must be relative to the ingest media root')
	}
	const parts = normalized.split('/')
	if (parts.some((part) => !part || part === '.' || part === '..')) {
		throw new Error('mediaFolderPath must not contain empty, dot, or parent-directory segments')
	}
	return parts.join('/')
}

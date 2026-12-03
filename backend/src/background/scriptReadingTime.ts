/**
 * Estimate spoken reading duration from script text.
 * CPS = characters per second (spaces count; ignore lone newlines).
 */

export const DEFAULT_SCRIPT_CPS = 15

/**
 * Part types whose on-air length is driven by the part script (CPS):
 * ILU family and SJV / ŠPORT. Plain SYN uses the linked media length instead.
 */
export const SCRIPT_DURATION_PART_TYPES = new Set(['ilu', 'doublebox', 'sjv', 'sport'])

/** Piece types that receive the story script reading time as on-air duration. */
export const SCRIPT_DURATION_PIECE_TYPES = new Set([
	'headline',
	'doublebox-ilu',
	'l3d-sjv',
	'l3d-sport'
])

/**
 * When these graphics sit on a SYN (or other media) part, On air still follows CPS —
 * SPRÁVY SJV / ŠPORT smoke stories are `partType: syn` with an `l3d-sjv` / `l3d-sport` bar.
 * Kept for marker-qualified detection when part type is not already in SCRIPT_DURATION_PART_TYPES.
 */
export const SCRIPT_DURATION_MARKER_PIECE_TYPES = new Set(['l3d-sjv', 'l3d-sport'])

/**
 * Part types whose on-air length is driven by the linked video clip (ffprobe)
 * when they are not on the script/CPS path.
 */
export const MEDIA_DURATION_PART_TYPES = new Set(['syn', 'vo', 'vt'])

/** Part types with a user-toggleable AUTO take. Intro/Outro are forced by manifests; SJV/ŠPORT are manual reads. */
export const AUTO_NEXT_PART_TYPES = new Set(['syn'])

/**
 * Normalize characters-per-second to a valid range (5-40), with fallback to default.
 */
export function normalizeScriptCps(cps: number | undefined | null): number {
	if (typeof cps !== 'number' || !Number.isFinite(cps) || cps <= 0) {
		return DEFAULT_SCRIPT_CPS
	}
	// Clamp to a practical speaking range.
	return Math.min(40, Math.max(5, cps))
}

/** Count characters that contribute to speaking time. */
export function countScriptCharacters(text: string | undefined | null): number {
	if (!text) {
		return 0
	}
	// Collapse whitespace runs so blank lines / padding do not inflate duration.
	const normalized = text.replace(/\s+/g, ' ').trim()
	return normalized.length
}

/** Reading duration in whole seconds (ceil). Empty script → undefined. */
export function estimateScriptReadingSeconds(
	text: string | undefined | null,
	cps: number | undefined | null = DEFAULT_SCRIPT_CPS
): number | undefined {
	const chars = countScriptCharacters(text)
	if (chars <= 0) {
		return undefined
	}
	const rate = normalizeScriptCps(cps)
	return Math.max(1, Math.ceil(chars / rate))
}

/** Format seconds as mm:ss (or h:mm:ss when needed). */
export function formatReadingClock(seconds: number | undefined): string {
	if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds < 0) {
		return '00:00'
	}
	const total = Math.floor(seconds)
	const h = Math.floor(total / 3600)
	const m = Math.floor((total % 3600) / 60)
	const s = total % 60
	const pad = (n: number) => String(n).padStart(2, '0')
	if (h > 0) {
		return `${pad(h)}:${pad(m)}:${pad(s)}`
	}
	return `${pad(m)}:${pad(s)}`
}

/**
 * Check if a part type (or its child graphics) uses script-derived duration.
 * Pass piece types so SJV/ŠPORT SYN stories with `l3d-sjv` / `l3d-sport` count.
 */
export function partUsesScriptDuration(
	partType: string | undefined | null,
	pieceTypes?: Iterable<string> | null
): boolean {
	if (SCRIPT_DURATION_PART_TYPES.has((partType ?? '').trim().toLowerCase())) {
		return true
	}
	if (!pieceTypes) {
		return false
	}
	for (const pieceType of pieceTypes) {
		if (SCRIPT_DURATION_MARKER_PIECE_TYPES.has((pieceType ?? '').trim().toLowerCase())) {
			return true
		}
	}
	return false
}

/**
 * Check if the part can request Sofie `autoNext`.
 * ILU / DoubleBox / SJV / ŠPORT stay manual by design. A SYN carrying an
 * `l3d-sjv`/`l3d-sport` marker is one of those manual reads too, not a clip AUTO.
 */
export function partSupportsAutoNext(
	partType: string | undefined | null,
	pieceTypes?: Iterable<string> | null
): boolean {
	if (pieceTypes) {
		for (const pieceType of pieceTypes) {
			if (SCRIPT_DURATION_MARKER_PIECE_TYPES.has((pieceType ?? '').trim().toLowerCase())) {
				return false
			}
		}
	}
	return AUTO_NEXT_PART_TYPES.has((partType ?? '').trim().toLowerCase())
}

/**
 * Check if a piece type receives script reading time as its duration.
 */
export function pieceReceivesScriptDuration(pieceType: string | undefined | null): boolean {
	return SCRIPT_DURATION_PIECE_TYPES.has((pieceType ?? '').trim().toLowerCase())
}

/**
 * Check if a part type uses media clip duration (SYN, VO, VT) — unless script markers apply.
 */
export function partUsesMediaDuration(
	partType: string | undefined | null,
	pieceTypes?: Iterable<string> | null
): boolean {
	if (partUsesScriptDuration(partType, pieceTypes)) {
		return false
	}
	return MEDIA_DURATION_PART_TYPES.has((partType ?? '').trim().toLowerCase())
}

/** Per-user CPS when set; otherwise application default (or built-in default). */
export function resolveEffectiveScriptCps(
	userScriptCps: number | null | undefined,
	settingsCps: number | undefined
): number {
	if (typeof userScriptCps === 'number' && Number.isFinite(userScriptCps) && userScriptCps > 0) {
		return normalizeScriptCps(userScriptCps)
	}
	return normalizeScriptCps(settingsCps ?? DEFAULT_SCRIPT_CPS)
}

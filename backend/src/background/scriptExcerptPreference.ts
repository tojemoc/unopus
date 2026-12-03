/**
 * Story-row script text display mode.
 *
 * 'none'    — no script text in the collapsed story row.
 * 'excerpt' — one-line excerpt (úryvok) of the script.
 * 'full'    — full script text (no pieces) in the collapsed story row.
 *
 * Built-in default: 'excerpt'.
 * ApplicationSettings.showPartScriptExcerpt (boolean) sets the site default
 * between 'excerpt' (on) and 'none' (off).
 * Per-account AuthUser.scriptRowTextMode overrides the site default when set
 * (null/undefined → follow site).
 */

export type ScriptRowTextMode = 'none' | 'excerpt' | 'full'

export const SCRIPT_ROW_TEXT_MODES: ScriptRowTextMode[] = ['none', 'excerpt', 'full']

export function isScriptRowTextMode(value: unknown): value is ScriptRowTextMode {
	return value === 'none' || value === 'excerpt' || value === 'full'
}

export const DEFAULT_SCRIPT_ROW_TEXT_SCALE = 1
export const MIN_SCRIPT_ROW_TEXT_SCALE = 1
export const MAX_SCRIPT_ROW_TEXT_SCALE = 2

export function isScriptRowTextScale(value: unknown): value is number {
	return (
		typeof value === 'number' &&
		Number.isFinite(value) &&
		value >= MIN_SCRIPT_ROW_TEXT_SCALE &&
		value <= MAX_SCRIPT_ROW_TEXT_SCALE
	)
}

/** Resolve the personal collapsed-row script text multiplier; invalid/unset means standard size. */
export function resolveScriptRowTextScale(value: unknown): number {
	return isScriptRowTextScale(value) ? value : DEFAULT_SCRIPT_ROW_TEXT_SCALE
}

/**
 * Resolve the effective script text mode for PART/story rows.
 */
export function resolveScriptRowTextMode(
	userPreference: ScriptRowTextMode | null | undefined,
	siteDefault: boolean | null | undefined
): ScriptRowTextMode {
	if (isScriptRowTextMode(userPreference)) {
		return userPreference
	}
	return siteDefault !== false ? 'excerpt' : 'none'
}

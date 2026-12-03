import type { ScriptRowTextMode } from '../scriptExcerptPreference'

export type UserRole = 'viewer' | 'editor' | 'admin'

export type UserTheme = 'dark' | 'light'

export interface AuthUser {
	id: string
	username: string
	displayName: string
	role: UserRole
	active: boolean
	/** Personal script CPS; null = use site default from ApplicationSettings. */
	scriptCps?: number | null
	/**
	 * Personal story-row script text mode ('none' | 'excerpt' | 'full').
	 * null = use ApplicationSettings.showPartScriptExcerpt (built-in default 'excerpt').
	 */
	scriptRowTextMode?: ScriptRowTextMode | null
	/** Personal story-row script text scale (1–2); null/invalid = standard size. */
	scriptRowTextScale?: number | null
	/** Personal dark/light theme; null = follow browser-local default. */
	theme?: UserTheme | null
}

export interface SessionUser extends AuthUser {}

export interface PublicUser extends AuthUser {}

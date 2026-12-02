import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
	applyThemeToDocument,
	getToggledTheme,
	persistThemePreference,
	resolveTheme,
	type ThemeMode
} from './theme'
import { useAppDispatch, useAppSelector } from '~/store/app'
import { updateMyProfile } from '~/store/auth'

type ThemeContextValue = {
	theme: ThemeMode
	setTheme: (theme: ThemeMode) => void
	toggle: () => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
	const dispatch = useAppDispatch()
	const userId = useAppSelector((s) => s.auth.user?.id)
	const accountTheme = useAppSelector((s) => s.auth.user?.theme)
	const [theme, setThemeState] = useState<ThemeMode>(() => resolveTheme())

	useEffect(() => {
		applyThemeToDocument(theme)
	}, [theme])

	const userIdRef = useRef(userId)
	// The user's latest local selection. Save echoes that don't match it are
	// stale — applying them could overwrite a newer choice when its save fails.
	const latestSelectionRef = useRef<ThemeMode | null>(null)
	useEffect(() => {
		// eslint-disable-next-line react-hooks/immutability
		if (userIdRef.current !== userId) latestSelectionRef.current = null
		userIdRef.current = userId
	}, [userId])
	// The account theme is the source of truth once known — it follows the user
	// across browsers. localStorage stays as the pre-login flash-free cache.
	useEffect(() => {
		if (accountTheme === 'dark' || accountTheme === 'light') {
			if (latestSelectionRef.current !== null && accountTheme !== latestSelectionRef.current) {
				return
			}
			persistThemePreference(accountTheme)
			setThemeState(accountTheme)
		}
		// userId included so an account change re-applies the saved theme even
		// when the theme value itself is unchanged between accounts.
	}, [accountTheme, userId])

	// Serialize account saves: responses arrive in request order, so a slower
	// older save can never overwrite a newer selection in the account or UI.
	const saveChain = useRef<Promise<unknown>>(Promise.resolve())
	const queueThemeSave = (next: ThemeMode) => {
		// eslint-disable-next-line react-hooks/immutability
		latestSelectionRef.current = next
		persistThemePreference(next)
		setThemeState(next)
		if (!userId) return
		const saveUserId = userId
		saveChain.current = saveChain.current
			.then(async () => {
				// A queued save must not land in another account after logout/login.
				if (userIdRef.current !== saveUserId) return false
				await dispatch(updateMyProfile({ theme: next })).unwrap()
				return true
			})
			.then((persisted) => {
				// Guard clears only when the save actually persisted for the same
				// account — a skipped save proves nothing. A newer outstanding
				// selection keeps its guard.
				// eslint-disable-next-line react-hooks/immutability
				if (persisted && latestSelectionRef.current === next) latestSelectionRef.current = null
			})
			.catch(() => undefined)
	}

	const value = useMemo(
		() => ({
			theme,
			setTheme: queueThemeSave,
			toggle: () => queueThemeSave(getToggledTheme(theme))
		}),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[theme, userId, dispatch]
	)

	return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeContextValue {
	const context = useContext(ThemeContext)
	if (!context) {
		throw new Error('useTheme must be used within ThemeProvider')
	}
	return context
}

export function useThemeOptional(): ThemeContextValue {
	const context = useContext(ThemeContext)
	const [theme, setThemeState] = useState<ThemeMode>(() => resolveTheme())

	useEffect(() => {
		if (context) {
			return
		}
		applyThemeToDocument(theme)
	}, [context, theme])

	if (context) {
		return context
	}

	return {
		theme,
		setTheme: (next: ThemeMode) => {
			persistThemePreference(next)
			setThemeState(next)
		},
		toggle: () => {
			const next = getToggledTheme(theme)
			persistThemePreference(next)
			setThemeState(next)
		}
	}
}

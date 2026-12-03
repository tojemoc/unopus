import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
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

	// The account theme applies once per login — it follows the user across
	// browsers. Save echoes are deliberately not applied: the local selection is
	// already ahead of them, and nothing pushes other devices' changes live, so
	// continuous reconciliation can only reintroduce stale writes. localStorage
	// stays as the pre-login flash-free cache.
	useEffect(() => {
		if (!userId) return
		if (accountTheme === 'dark' || accountTheme === 'light') {
			persistThemePreference(accountTheme)
			setThemeState(accountTheme)
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [userId])

	// Saves rely on the thunk itself: it serializes all profile writes and skips
	// any save whose session changed before it ran, so no guards are needed here.
	const applyThemeSelection = (next: ThemeMode) => {
		persistThemePreference(next)
		setThemeState(next)
		if (userId) {
			void dispatch(updateMyProfile({ theme: next }))
		}
	}

	const value = useMemo(
		() => ({
			theme,
			setTheme: applyThemeSelection,
			toggle: () => applyThemeSelection(getToggledTheme(theme))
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

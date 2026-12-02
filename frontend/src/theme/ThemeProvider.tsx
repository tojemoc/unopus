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

	// The account theme is the source of truth once known — it follows the user
	// across browsers. localStorage stays as the pre-login flash-free cache.
	useEffect(() => {
		if (accountTheme === 'dark' || accountTheme === 'light') {
			persistThemePreference(accountTheme)
			setThemeState(accountTheme)
		}
	}, [accountTheme])

	const value = useMemo(
		() => ({
			theme,
			setTheme: (next: ThemeMode) => {
				persistThemePreference(next)
				setThemeState(next)
				if (userId) {
					void dispatch(updateMyProfile({ theme: next })).catch(() => undefined)
				}
			},
			toggle: () => {
				const next = getToggledTheme(theme)
				persistThemePreference(next)
				setThemeState(next)
				if (userId) {
					void dispatch(updateMyProfile({ theme: next })).catch(() => undefined)
				}
			}
		}),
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

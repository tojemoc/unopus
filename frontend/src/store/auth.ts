import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import type { AuthUser, ScriptRowTextMode, UserTheme } from '~/lib/authApi'
import * as authApi from '~/lib/authApi'

export type AuthStatus = 'unknown' | 'authenticated' | 'unauthenticated'

interface AuthState {
	status: AuthStatus
	user: AuthUser | null
	error: string | null
}

const initialState: AuthState = {
	status: 'unknown',
	user: null,
	error: null
}

export const checkAuth = createAsyncThunk('auth/check', async () => {
	return authApi.fetchCurrentUser()
})

export const login = createAsyncThunk(
	'auth/login',
	async (payload: { username: string; password: string }, { rejectWithValue }) => {
		try {
			return await authApi.login(payload.username, payload.password)
		} catch (e) {
			return rejectWithValue(e instanceof Error ? e.message : 'Login failed')
		}
	}
)

export const logout = createAsyncThunk('auth/logout', async () => {
	await authApi.logout()
})

// Serialize profile writes: responses then land in request order, so an earlier
// request can never overwrite state written by a later one for the same account.
let updateChain: Promise<unknown> = Promise.resolve()

export const updateMyProfile = createAsyncThunk(
	'auth/updateMyProfile',
	async (
		payload: {
			scriptCps?: number | null
			scriptRowTextMode?: ScriptRowTextMode | null
			scriptRowTextScale?: number | null
			theme?: UserTheme | null
		},
		{ rejectWithValue, getState }
	) => {
		// Capture the session identity at dispatch time; a queued save must not
		// run under a different account after logout/login.
		const sessionUserId = (getState() as { auth: AuthState }).auth.user?.id
		const request = updateChain.then(() => {
			const currentUserId = (getState() as { auth: AuthState }).auth.user?.id
			if (!currentUserId || currentUserId !== sessionUserId) {
				throw new Error('session-changed')
			}
			return authApi.updateMyProfile(payload)
		})
		updateChain = request.catch(() => undefined)
		try {
			return await request
		} catch (e) {
			return rejectWithValue(e instanceof Error ? e.message : 'Profile update failed')
		}
	}
)

const authSlice = createSlice({
	name: 'auth',
	initialState,
	reducers: {},
	extraReducers: (builder) => {
		builder
			.addCase(checkAuth.pending, (state) => {
				state.status = 'unknown'
				state.error = null
			})
			.addCase(checkAuth.fulfilled, (state, action) => {
				if (action.payload) {
					state.status = 'authenticated'
					state.user = action.payload
				} else {
					state.status = 'unauthenticated'
					state.user = null
				}
			})
			.addCase(checkAuth.rejected, (state) => {
				state.status = 'unauthenticated'
				state.user = null
			})
			.addCase(login.pending, (state) => {
				state.error = null
			})
			.addCase(login.fulfilled, (state, action) => {
				state.status = 'authenticated'
				state.user = action.payload
				state.error = null
			})
			.addCase(login.rejected, (state, action) => {
				state.status = 'unauthenticated'
				state.user = null
				state.error = (action.payload as string) ?? 'Login failed'
			})
			.addCase(logout.fulfilled, (state) => {
				state.status = 'unauthenticated'
				state.user = null
			})
			.addCase(updateMyProfile.fulfilled, (state, action) => {
				// Ignore responses that land after logout or an account switch —
				// they must not resurrect or overwrite the current session user.
				if (state.user?.id !== action.payload.id) return
				state.user = action.payload
				state.error = null
			})
			.addCase(updateMyProfile.rejected, (state, action) => {
				// Session-changed skips are control flow, not user-facing errors.
				if (action.payload === 'session-changed') return
				state.error = (action.payload as string) ?? 'Profile update failed'
			})
	}
})

export const authReducer = authSlice.reducer

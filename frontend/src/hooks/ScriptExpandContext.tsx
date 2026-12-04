import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
	type Dispatch,
	type ReactNode,
	type SetStateAction
} from 'react'
import { getSocket } from '~/lib/socket'
import { useToasts } from '~/components/toasts/useToasts'
import { type PresenceEvictedPayload } from '~/hooks/usePresence'
import { elementByDataId, preserveViewportPosition } from '~/util/stableScroll'

type ScriptExpandContextValue = {
	expandedPartId: string | null
	setExpandedPartId: Dispatch<SetStateAction<string | null>>
	toggleExpandedPart: (partId: string) => void
}

const ScriptExpandContext = createContext<ScriptExpandContextValue | null>(null)

export function ScriptExpandProvider({ children }: { children: ReactNode }) {
	const toasts = useToasts()
	const [expandedPartId, setExpandedPartIdState] = useState<string | null>(null)
	const expandedPartIdRef = useRef(expandedPartId)
	expandedPartIdRef.current = expandedPartId

	const setExpandedPartId = useCallback<Dispatch<SetStateAction<string | null>>>((value) => {
		const previous = expandedPartIdRef.current
		const next = typeof value === 'function' ? value(previous) : value
		const anchorId = next ?? previous
		const anchor = anchorId ? elementByDataId('part-row', anchorId) : null
		preserveViewportPosition(anchor, () => setExpandedPartIdState(next))
	}, [])

	const toggleExpandedPart = useCallback((partId: string) => {
		setExpandedPartId((prev) => (prev === partId ? null : partId))
	}, [setExpandedPartId])

	useEffect(() => {
		const socket = getSocket()
		const onEvicted = (payload: PresenceEvictedPayload) => {
			if (!payload || payload.entityType !== 'part') {
				return
			}
			if (expandedPartIdRef.current !== payload.entityId) {
				return
			}
			const by = payload.byDisplayName?.trim()
			toasts.show({
				headerContent: 'Story lock taken',
				bodyContent: by
					? `${by} opened this story. Unsaved changes in this panel may be lost.`
					: 'Another user opened this story. Unsaved changes in this panel may be lost.'
			})
			setExpandedPartId(null)
		}
		socket.on('presence:evicted', onEvicted)
		return () => {
			socket.off('presence:evicted', onEvicted)
		}
	}, [toasts])

	const value = useMemo(
		() => ({ expandedPartId, setExpandedPartId, toggleExpandedPart }),
		[expandedPartId, setExpandedPartId, toggleExpandedPart]
	)
	return <ScriptExpandContext.Provider value={value}>{children}</ScriptExpandContext.Provider>
}

export function useScriptExpand(): ScriptExpandContextValue {
	const ctx = useContext(ScriptExpandContext)
	if (!ctx) {
		throw new Error('useScriptExpand must be used within ScriptExpandProvider')
	}
	return ctx
}

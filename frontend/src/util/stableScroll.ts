type SuspendedAnchorState = {
	originalOverflowAnchor: string
	pendingCorrections: number
}

const suspendedScrollAnchors = new WeakMap<HTMLElement, SuspendedAnchorState>()

/** Disable browser scroll anchoring until every overlapping manual correction completes. */
export function suspendBrowserAnchoring(target: HTMLElement): () => void {
	const existing = suspendedScrollAnchors.get(target)
	if (existing) {
		existing.pendingCorrections += 1
	} else {
		suspendedScrollAnchors.set(target, {
			originalOverflowAnchor: target.style.overflowAnchor,
			pendingCorrections: 1
		})
		target.style.overflowAnchor = 'none'
	}

	let released = false
	return () => {
		if (released) return
		released = true
		const state = suspendedScrollAnchors.get(target)
		if (!state) return
		state.pendingCorrections -= 1
		if (state.pendingCorrections > 0) return
		target.style.overflowAnchor = state.originalOverflowAnchor
		suspendedScrollAnchors.delete(target)
	}
}

/** Run a DOM-shrinking/growing update while keeping `anchor` at the same viewport position. */
export function preserveViewportPosition(anchor: Element | null | undefined, update: () => void): void {
	if (!anchor) {
		update()
		return
	}
	const scroller = anchor.closest('.rundown-sidebar-scroll')
	const offsetWithinScroller = (element: HTMLElement) => () =>
		anchor.getBoundingClientRect().top - element.getBoundingClientRect().top + element.scrollTop
	const offsetWithinWindow = () => anchor.getBoundingClientRect().top + window.scrollY
	const contentOffset =
		scroller instanceof HTMLElement ? offsetWithinScroller(scroller) : offsetWithinWindow
	const scrollAnchorTarget = scroller instanceof HTMLElement ? scroller : document.documentElement
	const releaseBrowserAnchoring = suspendBrowserAnchoring(scrollAnchorTarget)

	let beforeOffset: number
	try {
		beforeOffset = contentOffset()
		update()
	} catch (error) {
		releaseBrowserAnchoring()
		throw error
	}
	requestAnimationFrame(() => {
		requestAnimationFrame(() => {
			try {
				if (!anchor.isConnected) return
				const delta = contentOffset() - beforeOffset
				if (!delta) return
				if (scroller instanceof HTMLElement) {
					scroller.scrollTop += delta
				} else {
					window.scrollBy({ top: delta, behavior: 'instant' as ScrollBehavior })
				}
			} finally {
				releaseBrowserAnchoring()
			}
		})
	})
}

export function elementByDataId(kind: 'part-row' | 'piece-chip', id: string): Element | null {
	return document.querySelector(`[data-${kind}-id="${CSS.escape(id)}"]`)
}

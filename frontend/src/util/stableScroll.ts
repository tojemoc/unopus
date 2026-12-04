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
	const previousOverflowAnchor = scrollAnchorTarget.style.overflowAnchor
	scrollAnchorTarget.style.overflowAnchor = 'none'
	const restoreBrowserAnchoring = () => {
		scrollAnchorTarget.style.overflowAnchor = previousOverflowAnchor
	}

	const beforeOffset = contentOffset()
	try {
		update()
	} catch (error) {
		restoreBrowserAnchoring()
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
				restoreBrowserAnchoring()
			}
		})
	})
}

export function elementByDataId(kind: 'part-row' | 'piece-chip', id: string): Element | null {
	return document.querySelector(`[data-${kind}-id="${CSS.escape(id)}"]`)
}

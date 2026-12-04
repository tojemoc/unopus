/** Run a DOM-shrinking/growing update while keeping `anchor` at the same viewport position. */
export function preserveViewportPosition(anchor: Element | null | undefined, update: () => void): void {
	if (!anchor) {
		update()
		return
	}
	const scroller = anchor.closest('.rundown-sidebar-scroll')
	const beforeTop = anchor.getBoundingClientRect().top
	update()
	requestAnimationFrame(() => {
		requestAnimationFrame(() => {
			if (!anchor.isConnected) return
			const delta = anchor.getBoundingClientRect().top - beforeTop
			if (!delta) return
			if (scroller instanceof HTMLElement) {
				scroller.scrollTop += delta
			} else {
				window.scrollBy({ top: delta, behavior: 'instant' as ScrollBehavior })
			}
		})
	})
}

export function elementByDataId(kind: 'part-row' | 'piece-chip', id: string): Element | null {
	return document.querySelector(`[data-${kind}-id="${CSS.escape(id)}"]`)
}

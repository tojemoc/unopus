export interface PartAutoNameRule {
	fieldId: string
	name: string
}

function mediaStem(fileName: string): string {
	const leaf = fileName.split(/[\\/]/).pop() ?? fileName
	return leaf.replace(/\.[^.]+$/, '').trim()
}

function textValue(value: unknown): string {
	return typeof value === 'string' ? value.trim() : ''
}

/** Automatic story name candidate for the one piece/field that editorially identifies it. */
export function resolvePartAutoName(
	partType: string | undefined,
	pieceType: string,
	payload: Record<string, unknown>
): PartAutoNameRule | null {
	if (partType === 'syn' && pieceType === 'video') {
		const name = mediaStem(textValue(payload.fileName))
		return name ? { fieldId: 'fileName', name } : null
	}
	if (partType === 'ilu' && pieceType === 'l3d-headline') {
		const name = textValue(payload.headline)
		return name ? { fieldId: 'headline', name } : null
	}
	if (partType === 'sjv' && pieceType === 'l3d-sjv') {
		const name = textValue(payload.headline)
		return name ? { fieldId: 'headline', name } : null
	}
	if (partType === 'sport' && pieceType === 'l3d-sport') {
		const name = textValue(payload.headline)
		return name ? { fieldId: 'headline', name } : null
	}
	if (partType === 'syn' && (pieceType === 'l3d-sjv' || pieceType === 'l3d-sport')) {
		const name = textValue(payload.headline)
		return name ? { fieldId: 'headline', name } : null
	}
	return null
}

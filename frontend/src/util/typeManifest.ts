import type { TypeManifest } from '~backend/background/interfaces'

export function findTypeManifest(
	manifests: TypeManifest[] | null | undefined,
	typeId: string | undefined,
	entityType?: string
): TypeManifest | undefined {
	if (!manifests || !typeId) return undefined

	const scoped = entityType ? manifests.filter((m) => m.entityType === entityType) : manifests

	const exact = scoped.find((m) => m.id === typeId)
	if (exact) return exact

	const normalized = typeId.toLowerCase()
	const byId = scoped.find((m) => m.id.toLowerCase() === normalized)
	if (byId) return byId

	return scoped.find((m) => m.ingestType === typeId || m.ingestType?.toLowerCase() === normalized)
}

/** Resolve a piece/part type id to the canonical manifest id for comparisons */
export function normalizeTypeId(
	manifests: TypeManifest[] | null | undefined,
	typeId: string,
	entityType?: string
): string {
	return findTypeManifest(manifests, typeId, entityType)?.id ?? typeId.toLowerCase()
}

export function toolbarManifests(
	manifests: TypeManifest[] | null | undefined,
	entityType: string
): TypeManifest[] {
	return (
		manifests
			?.filter((m) => m.entityType === entityType)
			// techOnly types are always in the toolbar — ignore stale showInToolbar:false
			// left in the DB from older asset pins.
			.filter((m) => (m.techOnly ? true : m.showInToolbar !== false))
			// Grouped types (e.g. L3D) get their own toolbar control.
			.filter((m) => !m.toolbarGroup) ?? []
	)
}

/** Piece types collapsed into one toolbar control (e.g. L3D variants). */
export function toolbarGroupedManifests(
	manifests: TypeManifest[] | null | undefined,
	entityType: string,
	groupId: string
): TypeManifest[] {
	return (
		manifests
			?.filter((m) => m.entityType === entityType)
			.filter((m) => m.toolbarGroup === groupId) ?? []
	)
}

/**
 * Piece types editorially valid for a part type. The megarepo manifests use
 * non-optional defaultPieces for preset seeds and optional ones for pieces the
 * operator may add later; together they are the part's allow-list.
 */
export function allowedPieceTypeIdsForPart(
	manifests: TypeManifest[] | null | undefined,
	partType: string | undefined
): Set<string> | null {
	const partManifest = findTypeManifest(manifests, partType, 'part')
	if (!partManifest?.defaultPieces?.length) return null

	return new Set(
		partManifest.defaultPieces.map((piece) => normalizeTypeId(manifests, piece.pieceType, 'piece'))
	)
}

export function filterPieceManifestsForPart(
	manifests: TypeManifest[] | null | undefined,
	partType: string | undefined,
	pieceManifests: TypeManifest[]
): TypeManifest[] {
	const allowed = allowedPieceTypeIdsForPart(manifests, partType)
	if (!allowed) return pieceManifests

	return pieceManifests.filter((manifest) =>
		allowed.has(normalizeTypeId(manifests, manifest.id, 'piece'))
	)
}

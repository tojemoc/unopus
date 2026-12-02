import { type TypeManifest, TypeManifestEntity } from './interfaces'
import { partSupportsAutoNext } from './scriptReadingTime'

export const FORCED_AUTO_NEXT_TOOLTIP =
	"Sofie takes the next part automatically after this part's duration"

export function resolveForcedAutoNextTooltip(missingDuration: boolean): string {
	return missingDuration
		? `${FORCED_AUTO_NEXT_TOOLTIP}. Warning: no duration set, so Sofie cannot auto-take this part.`
		: FORCED_AUTO_NEXT_TOOLTIP
}

export interface ForcedAutoNextResult {
	forced: boolean
	/** Forced AUTO but no positive duration: Sofie cannot auto-take. */
	missingDuration: boolean
}

function findManifest(
	manifests: TypeManifest[] | null | undefined,
	id: string,
	entityType: TypeManifestEntity
): TypeManifest | undefined {
	return manifests?.find((m) => m.entityType === entityType && m.id === id)
}

/**
 * Data-driven mirror of the blueprint rule: AUTO is forced when the part type has
 * `autoNext` or any active piece type has `forcesAutoNext` in the manifests.
 */
export function resolveForcedAutoNext(
	manifests: TypeManifest[] | null | undefined,
	part: { partType: string; skip?: boolean; float?: boolean },
	pieces: Array<{ pieceType: string; skip?: boolean }>,
	effectiveDuration: number | undefined | null
): ForcedAutoNextResult {
	const forced =
		!part.skip &&
		!part.float &&
		(findManifest(manifests, part.partType, TypeManifestEntity.Part)?.autoNext === true ||
			pieces.some(
				(piece) =>
					!piece.skip &&
					findManifest(manifests, piece.pieceType, TypeManifestEntity.Piece)?.forcesAutoNext ===
						true
			))
	return {
		forced,
		missingDuration: forced && !(typeof effectiveDuration === 'number' && effectiveDuration > 0)
	}
}

/** Single exported AUTO truth: forced types/pieces always on; only AUTO-capable types may toggle. */
export function resolveAutoNextForExport(input: {
	partType: string
	durationMode: string
	forcedAutoNext: boolean
	pieceTypes?: Iterable<string> | null
	skip?: boolean
	float?: boolean
}): boolean {
	return Boolean(
		!input.skip &&
			!input.float &&
			(input.forcedAutoNext ||
				(partSupportsAutoNext(input.partType, input.pieceTypes) && input.durationMode === 'auto'))
	)
}

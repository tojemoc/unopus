#!/usr/bin/env bash
# Fetch canonical sofie megarepo assets/ for standalone CI / local use.
#
# Trust model (do not regress to mutable refs):
#   - Pin downloads to an immutable tojemoc/sofie commit SHA (never main / cursor/…).
#   - Verify each file's SHA-256 against EXPECTED_SHA256 before exporting.
#   - On download or checksum failure: delete partial files and exit 1.
#
# Bump: set SOFIE_ASSETS_REF default + every EXPECTED_SHA256 entry in the same commit.
#   git show <sha>:assets/<file>.json | sha256sum
# Contract: https://github.com/tojemoc/sofie/blob/main/docs/integration/MEGAREPO-ASSETS-FETCH.md
#
# Writes SOFIE_MEGAREPO_ASSETS to $GITHUB_ENV when present; also exports in this shell.
set -euo pipefail

DEST="${1:-${GITHUB_WORKSPACE:-.}/.sofie-assets}"
mkdir -p "$DEST"
DEST="$(cd "$DEST" && pwd)"

# Immutable pin: tojemoc/sofie@02258259ad1a5a45630f9a7eb4cc0e8a000ff0d7
# (smoke rundown synced with Export rundown.json).
# Bump SHA + checksums together.
# Reject mutable overrides (main, tags, short SHAs). Only a full 40-char commit SHA is allowed.
PINNED_SOFIE_ASSETS_REF="51d2882f133052219436d8d8ee3e036439930adb"
SOFIE_ASSETS_REF="${SOFIE_ASSETS_REF:-$PINNED_SOFIE_ASSETS_REF}"
if [[ ! "$SOFIE_ASSETS_REF" =~ ^[0-9a-f]{40}$ ]]; then
	echo "SOFIE_ASSETS_REF must be a full 40-char lowercase commit SHA (got: ${SOFIE_ASSETS_REF})" >&2
	exit 1
fi
BASE="https://raw.githubusercontent.com/tojemoc/sofie/${SOFIE_ASSETS_REF}/assets"

# filename → expected sha256 (of the pinned commit's assets/)
declare -A EXPECTED_SHA256=(
	[spravy-v3-smoke-rundown.json]=79663a27a28b6248ea06b885b417a50214a2a05ebb2c8b6b3d3d99c695f09229
	[sofie-rundown-editor-piece-types.json]=1e0ebba53b9576d297a972710a1fff3cdd2101b58895589fdad75a8425b1b168
	[sofie-rundown-editor-part-types.json]=ee5ec2ca075b6563afe3b3d21ae075451b558f73ad2628a28c3ff58c4c4b34fd
	[sofie-rundown-editor-segment-types.json]=e381dcb5d533822ad72bac656d21b6ad07e3ac5a32159d2499e435ecf7def7ee
)

FILES=(
	spravy-v3-smoke-rundown.json
	sofie-rundown-editor-piece-types.json
	sofie-rundown-editor-part-types.json
	sofie-rundown-editor-segment-types.json
)

# Stage under DEST so a failed/interrupted fetch never clobbers a prior valid set.
STAGE="$(mktemp -d "${DEST}/.fetch-XXXXXX")"
cleanup_partial() {
	rm -rf "${STAGE}"
}
trap 'cleanup_partial' EXIT INT TERM

for f in "${FILES[@]}"; do
	if ! curl -fsSL --connect-timeout 15 --max-time 120 -o "$STAGE/$f" "$BASE/$f"; then
		echo "Failed to download $f from sofie@${SOFIE_ASSETS_REF}" >&2
		cleanup_partial
		exit 1
	fi
	actual="$(sha256sum "$STAGE/$f" | awk '{print $1}')"
	expected="${EXPECTED_SHA256[$f]}"
	if [[ "$actual" != "$expected" ]]; then
		echo "Checksum mismatch for $f (sofie@${SOFIE_ASSETS_REF})" >&2
		echo "  expected: $expected" >&2
		echo "  actual:   $actual" >&2
		cleanup_partial
		exit 1
	fi
done

for f in "${FILES[@]}"; do
	mv -f "$STAGE/$f" "$DEST/$f"
done

trap - EXIT INT TERM
cleanup_partial

if [ -n "${GITHUB_ENV:-}" ]; then
	echo "SOFIE_MEGAREPO_ASSETS=$DEST" >>"$GITHUB_ENV"
fi
export SOFIE_MEGAREPO_ASSETS="$DEST"
echo "Fetched and verified sofie megarepo assets from ${SOFIE_ASSETS_REF} into $DEST"

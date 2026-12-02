#!/usr/bin/env bash
# Create today's NAS clips folder:
#   ${INGEST_MEDIA_ROOT}/<yy>_PROJEKTY/016_Spravy_360s/<MMDD>
# The rundown editor lists clips per broadcast day from that folder, and piece
# payloads embed the full tree-relative path so rundowns of any date resolve.
# Run on the NAS or a host with a read-write mount via cron, e.g.:
#   5 0 * * * INGEST_MEDIA_ROOT=/mnt/nas/ingest /opt/unopus/scripts/create-daily-clips-folder.sh
set -euo pipefail

mkdir -p "${INGEST_MEDIA_ROOT:?Set INGEST_MEDIA_ROOT to the ingest media root}/$(date +%y)_PROJEKTY/016_Spravy_360s/$(date +%m%d)"

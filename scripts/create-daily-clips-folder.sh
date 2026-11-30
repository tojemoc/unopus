#!/usr/bin/env bash
# Create today's NAS clips folder: ${INGEST_MEDIA_ROOT}/clips/<yy-mm-dd>.
# The rundown editor lists clips per broadcast day from that folder (T08).
# Run on the NAS or a host with a read-write mount via cron, e.g.:
#   5 0 * * * INGEST_MEDIA_ROOT=/mnt/nas/ingest /opt/unopus/scripts/create-daily-clips-folder.sh
set -euo pipefail

mkdir -p "${INGEST_MEDIA_ROOT:?Set INGEST_MEDIA_ROOT to the ingest media root}/clips/$(date +%y-%m-%d)"

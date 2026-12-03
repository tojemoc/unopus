#!/usr/bin/env bash
# Create today's NAS clips folder:
#   ${INGEST_MEDIA_ROOT}/<yy>_PROJEKTY/016_Spravy_360s/<MMDD>
# The rundown editor lists clips per broadcast day from that folder, and piece
# payloads embed the full tree-relative path so rundowns of any date resolve.
# Run on the NAS or a host with a read-write mount via cron, e.g.:
#   5 0 * * * INGEST_MEDIA_ROOT=/mnt/nas/ingest /opt/unopus/scripts/create-daily-clips-folder.sh
# The schedule above fires at host-local 00:05 — TZ inside date does not change
# WHEN the job runs. On hosts outside the studio timezone, pin the schedule too
# (CRON_TZ=Europe/Bratislava where cron supports it) or the new-day folder
# appears at the wrong wall-clock time.
# The day boundary is pinned to the studio timezone (Europe/Bratislava) so this
# script and the rundown editor agree regardless of host TZ — keep in sync with
# BROADCAST_DAY_TIMEZONE in backend/src/background/media.ts.
#
# Rollout: legacy clips/<yy-mm-dd> folders can stay in place — rundowns already
# cut from them embed the legacy relative path in their piece payloads, which
# still resolves as long as the folders exist. Moving them into the tree would
# break those embedded paths, so don't; expired rundowns age out on their own.
set -euo pipefail

mkdir -p "${INGEST_MEDIA_ROOT:?Set INGEST_MEDIA_ROOT to the ingest media root}/$(TZ='Europe/Bratislava' date +%y)_PROJEKTY/016_Spravy_360s/$(TZ='Europe/Bratislava' date +%m%d)"

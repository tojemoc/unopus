# syntax=docker/dockerfile:1
# ---------- Build Stage ----------
FROM node:26-slim AS builder

# Set production environment
ENV NODE_ENV=production
ENV DATA_DIR=/app/data

# Set working directory
WORKDIR /app

# Node 25+ no longer bundles Corepack; the packageManager field pins Yarn.
# Keep the Corepack cache readable by the runtime node user.
ENV COREPACK_HOME=/usr/local/share/corepack
RUN npm install --global corepack@0.36.0 && corepack enable

# Copy the entire repo
COPY . .

# Install all dependencies (incl. devDeps)
RUN yarn install --frozen-lockfile

# Canonical type manifests live in tojemoc/sofie assets/ (not this repo).
# fetch-sofie-megarepo-assets.sh pins an immutable commit SHA and verifies SHA-256s.
# The GFX editor is committed in gfx-editor/; bundling the pinned demo-assets
# template payload lets the backend serve it against real templates same-origin.
#
# ffmpeg (ffprobe) stays in the image: media picker / Source length / VO-VT timing
# spawn `ffprobe`. Without it, probes fail silently and On air is never seeded from clip length.
RUN --mount=type=secret,id=demo_assets_token \
	apt-get update && apt-get install -y --no-install-recommends curl ca-certificates ffmpeg git \
	&& bash scripts/fetch-sofie-megarepo-assets.sh /app/.sofie-assets \
	&& DEMO_ASSETS_TOKEN="$(cat /run/secrets/demo_assets_token 2>/dev/null || true)" \
		bash scripts/fetch-sofie-demo-assets-templates.sh /app/demo-assets-checkout \
	&& apt-get purge -y curl git \
	&& apt-get autoremove -y \
	&& rm -rf /var/lib/apt/lists/* \
	&& command -v ffprobe >/dev/null
ENV SOFIE_MEGAREPO_ASSETS=/app/.sofie-assets
ENV DEMO_ASSETS_ROOT=/app/demo-assets-checkout

# Build the app
RUN yarn build

RUN mkdir -p /app/data /app/ingest && chown -R node:node /app/data /app/ingest /app/demo-assets-checkout

USER node

# Default command (adjust as needed)
CMD ["yarn", "start"]

EXPOSE 3010/tcp
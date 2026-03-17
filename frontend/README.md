# Frontend

This repo is the full PM portal frontend source-of-truth.

## Layout

- `site/` = human-edited route source
- `dist/` = built static output for Cloudflare assets
- `legacy_v2/` = archived reference only
- `scripts/build_frontend.py` = rebuilds `dist/` from `site/`
- `scripts/build_frontend.sh` = shell wrapper for the same build

## Important routes

- `/` → Home
- `/home/`
- `/projects/`
- `/pipelines/`
- `/agent-factory/`
- `/appcreator/`
- `/portalcreator/`
- `/research-core/`
- `/lorecore/`
- `/game-designer/`
- `/state/`
- `/settings/`

## Design direction

- 3 lanes stay
- Home is history-first and chat-first
- right rail stays, but compact and organized
- no calendar / day-planner clutter on PM
- Research Core and Game Designer are now included as first-class routes

## Build

```bash
./scripts/build_frontend.sh
```

## Note

Deployment config is left intentionally conservative in this package.
Treat this repo as the frontend source first, then point Cloudflare at the built `dist/` when the portal state is approved.

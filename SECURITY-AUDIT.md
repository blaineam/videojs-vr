# Security Audit

- **Last audit:** 2026-12-09 (AI-assisted, Claude, iterative loop)
- **Audited commit:** 4d0773391e22d9d78597d18e76af33004b25db3a
- **Result:** clean after 2 passes (accepted risks below)
- **Method:** see AUDIT-PROMPT.md template (checklist + fix-until-clean loop)
- **Upstream:** fork of videojs/videojs-vr; audit focused on fork-only code (src/vr-hud.js, vr-gallery.js, WebXR code) and supply chain.

## Findings fixed
| # | Severity | Area | Summary |
|---|----------|------|---------|
| 1 | Medium | CI | Actions referenced by mutable tags (incl. `softprops/action-gh-release@v1` in the job holding `contents: write`, `id-token: write`, NPM_TOKEN); now SHA-pinned, upgraded. |
| 2 | Low | CI | No top-level `permissions`; CI jobs ran with default token scope. Now `contents: read`; checkout no longer persists credentials. |
| 3 | Low | Supply chain | Unused `follow-redirects` listed as a runtime dependency, forcing it onto every consumer install; moved to `overrides`. |
| 4 | Info | Hygiene | Added SECURITY.md and Dependabot (npm + github-actions). |

## Checked, no issue
- No `innerHTML`, `eval`, `new Function`, `document.write`, `postMessage`/`message` listeners in `src/`; gallery titles are drawn to canvas, not DOM.
- Media/thumbnail textures load with `crossOrigin = 'anonymous'`; no credentials sent cross-origin.
- `videojs.mergeOptions` only merges plugin options (no `__proto__` merging of untrusted JSON).
- Examples load video.js from CDN with SRI; iframe example is sandboxed.
- No source maps in `dist/`. No secrets in tree or history (workflow `secrets.*` references only).
- `npm audit --omit=dev`: 0 vulnerabilities (three 0.183.2 pinned).

## Accepted risks (do not re-raise)
- Dev-only advisories (glob via shelljs/shx/@videojs/generator-helpers; ~33 moderate/high in build tooling, no upstream fix). Not shipped in the bundle.
- `dist/` is committed intentionally for direct browser usage.

## Follow-up closed 2026-12-10
- Release workflow now refuses tags not on main or not matching package.json; `npm publish --ignore-scripts`; Node 22; CODEOWNERS for workflows/package files; `scripts/check-workflows.js` (run by lint) fails on unpinned actions or missing guards.
- Remaining outside the repo (needs owner login on npmjs.com): switch to npm trusted publishing and drop NPM_TOKEN.

## Owner action required (superseded above)
- Consider enabling branch protection and requiring a reviewer on `.github/workflows/release.yml` changes.
- Consider scoping the npm token to this package, or switching to npm trusted publishing (OIDC) and dropping `NPM_TOKEN`.
- Workflows use Node 20.x (EOL); bump when convenient.

## Needs QA build
- `npm ci && npm test` (Karma/Chrome) not run locally; no `src/` changes were made, and the lockfile change only flips `follow-redirects` to dev. CI will exercise it.

## History
| Date | Commit | Passes | Result |
|------|--------|--------|--------|
| 2026-12-09 | 4d07733 | 2 | clean with accepted risks |

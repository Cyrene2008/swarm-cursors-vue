# Changelog

## 1.2.0

- The bottom HUD is hidden by default. A page can enable it with
  `meta.swarmCursors: { hud: true }` (or the `hud` plugin option).
- Sound is disabled by default. Enable it per page or globally with
  `sound: true`.
- After the rebuild, the overlay fades out without the cursors flying away.
  One small companion cursor stays and follows the pointer.
- Route changes show a themed cover first, then capture the page behind it and
  rebuild. The visitor never sees the finished new page get erased.
- `captureDelay` gives dynamic content time to load behind the cover.
- Images inside a rounded, clipped wrapper (circular avatars) inherit the
  wrapper's radius, so the rebuilt avatar stays circular.

## 1.1.0

- Per-page configuration through `meta.swarmCursors` / `definePageMeta`.
- `setPageEnabled()` and `pageEnabled` state.
- Pink pill theme, `accentDark`, `danger` and a custom `colors` palette.

## 1.0.0

- Initial Vue 3 plugin: global pill, lazy engine chunk, auto start,
  router integration, SSR no-op and CSP-compatible styles.

# Manifest V3 Future-Proofing Notes

This document tracks known and anticipated changes to the Chrome Extensions Manifest V3 platform that may affect Minimal Cookie Guard.

## Current Status (February 2026)

The extension is fully Manifest V3 compliant. Manifest V2 is deprecated and no longer accepted for new Web Store submissions.

---

## Areas to Watch

### 1. `chrome.scripting.executeScript` Changes

**Risk: Medium**

The `chrome.scripting` API may receive stricter controls. Google has discussed requiring more granular host permissions or user-granted per-site permissions.

**Mitigation:**
- The extension already uses `activeTab` alongside `<all_urls>`. If per-site prompting becomes mandatory, the extension can fall back to `activeTab`-only mode where users grant access via the toolbar icon.
- Consider implementing `chrome.permissions.request()` for on-demand host permission grants.

### 2. `<all_urls>` Host Permission Restrictions

**Risk: Medium-High**

Chrome is moving toward stricter host permission enforcement. Future versions may:
- Require explicit user approval for broad host permissions during install
- Default to "on click" rather than "on all sites"
- Introduce site-access controls in the extensions toolbar

**Mitigation:**
- The extension works correctly in "on click" mode since it injects scripts via `chrome.tabs.onUpdated`.
- Add a first-run onboarding page explaining why broad access is needed and guide users to grant "on all sites" access.
- Implement `optional_host_permissions` as a fallback if `<all_urls>` stops being grantable at install time.

### 3. Service Worker Lifecycle Changes

**Risk: Low**

Service workers in MV3 are event-driven and terminate after ~30 seconds of inactivity. Future changes may further reduce this timeout or change wake-up behavior.

**Mitigation:**
- The background script is already stateless and event-driven.
- All persistent state is stored in `chrome.storage.sync`, not in service worker memory.
- No long-running timers or intervals exist in the background script.

### 4. Content Security Policy Tightening

**Risk: Low**

The CSP for extension pages may become more restrictive. Currently set to `script-src 'self'; object-src 'self'`.

**Mitigation:**
- The popup uses no inline scripts (React is bundled via Vite).
- No `eval()`, `new Function()`, or inline event handlers are used anywhere.
- The extension is already compliant with the strictest CSP policies.

### 5. `chrome.storage` Quota and API Changes

**Risk: Low**

Storage quotas may change. Currently `chrome.storage.sync` allows ~100KB total and 8KB per item.

**Mitigation:**
- The extension stores minimal data (toggles, domain overrides, keywords).
- Implement a cleanup routine to prune old `lastAction` entries if storage approaches limits.
- Consider `chrome.storage.local` as a fallback for larger datasets.

### 6. DeclarativeNetRequest Integration

**Risk: Informational**

Chrome's `declarativeNetRequest` API is the MV3 replacement for `webRequest` blocking. While Minimal Cookie Guard does not use network-level blocking, future enhancements (e.g., blocking cookie-setting requests before consent) could leverage this API.

**Potential Enhancement:**
- Add `declarativeNetRequest` rules to block known tracking cookies before consent banners even appear.
- This would complement the existing banner-clicking approach.

### 7. Side Panel API

**Risk: Informational**

Chrome now supports `chrome.sidePanel` for extensions. This could be an alternative to the popup for more detailed controls.

**Potential Enhancement:**
- Add a side panel view for advanced settings (custom keyword management, domain allowlists, action history).
- Keep the popup for quick toggles and status.

---

## Recommended Maintenance Schedule

| Frequency | Action |
|---|---|
| Monthly | Check Chrome release notes for extension API changes |
| Quarterly | Test against Chrome Canary for upcoming breaking changes |
| Per Chrome major release | Verify all permissions and APIs still function as expected |
| Annually | Review and update this document |

## Resources

- [Chrome Extensions MV3 Migration Guide](https://developer.chrome.com/docs/extensions/develop/migrate)
- [Chrome Extensions API Reference](https://developer.chrome.com/docs/extensions/reference/api)
- [Chrome Release Blog](https://developer.chrome.com/blog)
- [Chromium Extensions Mailing List](https://groups.google.com/a/chromium.org/g/chromium-extensions)

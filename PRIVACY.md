# Privacy Policy for Minimal Cookie Guard

**Last updated:** February 2026

## Overview

Minimal Cookie Guard is a browser extension that automatically handles cookie consent banners by rejecting optional cookies on your behalf. Your privacy is our top priority. This document explains what data the extension accesses, how it is used, and what is stored.

## Data Collection

**Minimal Cookie Guard does not collect, transmit, or share any personal data.**

The extension does not:
- Track your browsing history
- Send data to external servers
- Use analytics or telemetry
- Store personally identifiable information
- Access page content beyond cookie consent banners

## Data Storage

The extension stores the following data **locally on your device** using Chrome's `chrome.storage.sync` API:

| Data | Purpose |
|---|---|
| Global enabled/disabled toggle | Remember whether the extension is active |
| Per-domain settings | Remember which sites you have enabled or disabled |
| Custom keyword list | Optional user-defined keywords for banner detection |
| Last action log | Display the most recent action taken on each domain |

This data syncs across your signed-in Chrome browsers via your Google account (standard Chrome sync behavior). No data is sent to any third-party servers.

## Permissions Justification

| Permission | Why it is needed |
|---|---|
| `storage` | Save your preferences locally via `chrome.storage.sync` |
| `activeTab` | Read the current tab's URL to display the domain and apply per-site settings |
| `scripting` | Inject the content script that detects and interacts with cookie banners |
| Host permission: `<all_urls>` | Allow the content script to run on any website you visit, since cookie banners appear across all domains |

## How the Extension Works

1. When you navigate to a webpage, the background service worker checks if the extension is enabled for that domain.
2. If enabled, it injects a content script into the page.
3. The content script observes the DOM for cookie consent banners using a MutationObserver.
4. When a banner is detected, the script clicks the "reject" or "necessary only" button using text-matching heuristics.
5. The result is stored locally so the popup can display the last action taken.

At no point is page content, URLs, or any other data transmitted outside of your browser.

## Third-Party Services

This extension does not integrate with any third-party services, APIs, or analytics platforms.

## Data Retention

All stored data remains on your device (and synced Chrome profile) until you:
- Uninstall the extension (all data is removed)
- Clear extension storage manually
- Disable Chrome sync

## Children's Privacy

This extension does not knowingly collect any data from children under 13 years of age. Since no personal data is collected from any user, there is no special handling required.

## Changes to This Policy

If this privacy policy is updated, the changes will be reflected in the extension's Web Store listing and in this document with an updated date.

## Contact

If you have questions about this privacy policy, please open an issue on the project's GitHub repository.

## Compliance

This privacy policy is designed to comply with:
- Chrome Web Store Developer Program Policies
- General Data Protection Regulation (GDPR)
- California Consumer Privacy Act (CCPA)

The extension's minimal data footprint and zero external data transmission make compliance straightforward.

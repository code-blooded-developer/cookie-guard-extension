/**
 * Content script entry point.
 *
 * Uses MutationObserver to detect when consent banners appear in the DOM.
 * Debounces repeated mutations and stops observing once an action is taken.
 */

import { handleConsentBanner, type HandleResult } from "./cookieHandler";

const isDev = process.env.NODE_ENV !== "production";

function log(...args: unknown[]): void {
  if (isDev) {
    console.log("[CookieGuard:Content]", ...args);
  }
}

/** Configuration */
const DEBOUNCE_MS = 500;
const MAX_ATTEMPTS = 15;
const INITIAL_DELAY_MS = 800;
const RETRY_INTERVAL_MS = 1000;

let observer: MutationObserver | null = null;
let debounceTimer: ReturnType<typeof setTimeout> | null = null;
let attempts = 0;
let actionTaken = false;

/**
 * Notify the background service worker about the result.
 */
function notifyBackground(result: HandleResult): void {
  try {
    chrome.runtime.sendMessage({
      type: "COOKIE_GUARD_ACTION",
      payload: result,
    });
  } catch {
    // Extension context may be invalidated
  }
}

/**
 * Core scan function. Called on DOM mutations and initial load.
 */
function scan(customKeywords: string[]): void {
  if (actionTaken) return;
  if (attempts >= MAX_ATTEMPTS) {
    log("Max attempts reached, stopping");
    cleanup();
    return;
  }

  attempts++;
  log(`Scan attempt ${attempts}/${MAX_ATTEMPTS}`);

  const result = handleConsentBanner(customKeywords);

  if (result.success) {
    log("Action taken:", result.action);
    actionTaken = true;
    notifyBackground(result);
    cleanup();
  }
}

/**
 * Debounced scan triggered by MutationObserver.
 */
function debouncedScan(customKeywords: string[]): void {
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => scan(customKeywords), DEBOUNCE_MS);
}

/**
 * Clean up observers and timers to prevent memory leaks.
 */
function cleanup(): void {
  if (observer) {
    observer.disconnect();
    observer = null;
  }
  if (debounceTimer) {
    clearTimeout(debounceTimer);
    debounceTimer = null;
  }
}

/**
 * Initialize the content script.
 * Receives custom keywords from the background script via message.
 */
function init(customKeywords: string[] = []): void {
  log("Initializing on", window.location.hostname);

  // Initial scan after a short delay (wait for page to render banners)
  setTimeout(() => {
    scan(customKeywords);

    // If not already handled, start observing DOM
    if (!actionTaken) {
      observer = new MutationObserver(() => {
        debouncedScan(customKeywords);
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true,
      });

      // Retry scans at intervals for lazy-loaded banners
      let retryCount = 0;
      const retryInterval = setInterval(() => {
        if (actionTaken || retryCount >= 5) {
          clearInterval(retryInterval);
          return;
        }
        retryCount++;
        scan(customKeywords);
      }, RETRY_INTERVAL_MS);
    }
  }, INITIAL_DELAY_MS);
}

/**
 * Listen for messages from the background script.
 */
chrome.runtime.onMessage.addListener((message) => {
  if (message.type === "INIT_COOKIE_GUARD") {
    init(message.customKeywords || []);
  }
});

// Auto-initialize if the script is injected directly
init();
